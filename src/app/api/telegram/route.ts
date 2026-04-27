import { NextResponse } from "next/server"
import { Bot, webhookCallback } from "grammy"
import { OpenAI } from "openai"
import { createClient } from "@/lib/supabase/server"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN || "")

// State management helpers
async function getSession(supabase: any, telegramId: number) {
  const { data } = await supabase
    .from("telegram_sessions")
    .select("*")
    .eq("telegram_id", telegramId)
    .single()
  return data
}

async function createOrUpdateSession(supabase: any, telegramId: number, data: any) {
  const { data: existing } = await supabase
    .from("telegram_sessions")
    .select("id")
    .eq("telegram_id", telegramId)
    .single()

  if (existing) {
    await supabase
      .from("telegram_sessions")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", existing.id)
  } else {
    await supabase.from("telegram_sessions").insert({
      telegram_id: telegramId,
      ...data,
    })
  }
}

// /start command
bot.command("start", async (ctx) => {
  const welcomeMessage = `
👋 Assalomu alaykum! **Shifonur** botiga xush kelibsiz.

Men tibbiy yordamchi botman. Quyidagi imkoniyatlarga egaman:

🩺 **/new** - Yangi bemor qo'shish va konsultatsiya boshlash
🎤 Ovozli xabarlar - Simptomlarni ovoz orqali yuboring
📋 **/help** - Yordam

Botdan foydalanish uchun telefon raqamingiz bilan ro'yxatdan o'ting.
`

  await ctx.reply(welcomeMessage, { parse_mode: "Markdown" })
})

// /help command
bot.command("help", async (ctx) => {
  await ctx.reply(`
📋 **Bot buyruqlari:**

/start - Botni ishga tushirish
/new - Yangi bemor va konsultatsiya
/cancel - Joriy amalni bekor qilish

**Ovozli xabarlar:**
Bemor simptomlarini ovoz orqali yuboring, men matnga aylantirib saqlayman.

**Misol:**
"Bemor 38.5 daraja harorat, bosh og'rig'i, yotal bilan keldi"
  `, { parse_mode: "Markdown" })
})

// /cancel command
bot.command("cancel", async (ctx) => {
  const supabase = createClient()
  const session = await getSession(supabase, ctx.from?.id || 0)

  if (session) {
    await supabase
      .from("telegram_sessions")
      .update({ current_state: "idle", temp_data: {} })
      .eq("id", session.id)
  }

  await ctx.reply("❌ Amal bekor qilindi. Bosh sahifaga qaytdik.")
})

// /new command - Start patient registration flow
bot.command("new", async (ctx) => {
  const supabase = createClient()

  await createOrUpdateSession(supabase, ctx.from?.id || 0, {
    username: ctx.from?.username,
    current_state: "awaiting_name",
    temp_data: {},
  })

  await ctx.reply(`
🩺 **Yangi bemor qo'shish**

Iltimos, bemorni to'liq F.I.O. sini kiriting:
*Masalan: Karimov Azizbek Zoir o'g'li*
  `, { parse_mode: "Markdown" })
})

// Handle text messages (state machine)
bot.on("message:text", async (ctx) => {
  const supabase = createClient()
  const telegramId = ctx.from?.id || 0
  const text = ctx.message.text

  const session = await getSession(supabase, telegramId)

  if (!session || session.current_state === "idle") {
    await ctx.reply("❗ Iltimos, avval /new buyrug'ini bosing.")
    return
  }

  switch (session.current_state) {
    case "awaiting_name": {
      await supabase
        .from("telegram_sessions")
        .update({
          current_state: "awaiting_dob",
          temp_data: { full_name: text },
        })
        .eq("id", session.id)

      await ctx.reply(`
✅ F.I.O.: ${text}

📅 Endi tug'ilgan sanasini kiriting (DD.MM.YYYY yoki KK.OO.YYYY):
*Masalan: 15.03.1990*
      `, { parse_mode: "Markdown" })
      break
    }

    case "awaiting_dob": {
      const dob = text.match(/(\d{1,2})[\.\/\-](\d{1,2})[\.\/\-](\d{4})/)
      if (!dob) {
        await ctx.reply("❗ Noto'g'ri format. Iltimos DD.MM.YYYY formatida kiriting:")
        return
      }

      const formattedDate = `${dob[3]}-${dob[2].padStart(2, "0")}-${dob[1].padStart(2, "0")}`

      await supabase
        .from("telegram_sessions")
        .update({
          current_state: "awaiting_gender",
          temp_data: { ...session.temp_data, date_of_birth: formattedDate },
        })
        .eq("id", session.id)

      await ctx.reply(`
📅 Tug'ilgan sana: ${text}

👤 Jinsini tanlang:
1️⃣ Erkak
2️⃣ Ayol
      `)
      break
    }

    case "awaiting_gender": {
      let gender: string
      if (text === "1" || text.toLowerCase() === "erkak" || text === "1️⃣") {
        gender = "male"
      } else if (text === "2" || text.toLowerCase() === "ayol" || text === "2️⃣") {
        gender = "female"
      } else {
        await ctx.reply("❗ Iltimos 1 (Erkak) yoki 2 (Ayol) kiriting:")
        return
      }

      await supabase
        .from("telegram_sessions")
        .update({
          current_state: "awaiting_symptoms",
          temp_data: { ...session.temp_data, gender },
        })
        .eq("id", session.id)

      await ctx.reply(`
👤 Jinsi: ${gender === "male" ? "Erkak" : "Ayol"}

📝 Endi simptomlarni matn yoki ovoz orqali yuboring:
*Masalan: Harorat 38.5, bosh og'rig'i, halsizlik*
      `, { parse_mode: "Markdown" })
      break
    }

    case "awaiting_symptoms": {
      // Create patient
      const { data: patient, error: patientError } = await supabase
        .from("patients")
        .insert({
          full_name: session.temp_data.full_name,
          date_of_birth: session.temp_data.date_of_birth,
          gender: session.temp_data.gender,
          phone: ctx.from?.username || null,
        })
        .select()
        .single()

      if (patientError || !patient) {
        await ctx.reply("❌ Bemorni saqlashda xatolik: " + patientError?.message)
        return
      }

      // Create consultation
      const { data: consultation, error: consultError } = await supabase
        .from("consultations")
        .insert({
          patient_id: patient.id,
          symptoms: text,
          source: "telegram",
        })
        .select()
        .single()

      if (consultError || !consultation) {
        await ctx.reply("❌ Konsultatsiyani saqlashda xatolik")
        return
      }

      // Update session
      await supabase
        .from("telegram_sessions")
        .update({
          current_state: "idle",
          patient_id: patient.id,
          temp_data: {},
        })
        .eq("id", session.id)

      // Create telegram_consultation link
      await supabase.from("telegram_consultations").insert({
        session_id: session.id,
        consultation_id: consultation.id,
        original_message: text,
      })

      await ctx.reply(`
✅ **Bemor va konsultatsiya saqlandi!**

👤 **Bemor:** ${patient.full_name}
🆔 **ID:** ${patient.id}
📅 **Sana:** ${new Date().toLocaleDateString("uz-UZ")}

Veb-interfeysda ko'rish: ${process.env.NEXT_PUBLIC_APP_URL}/patients/${patient.id}

Yangi konsultatsiya uchun /new buyrug'ini ishlating.
      `, { parse_mode: "Markdown" })
      break
    }
  }
})

// Handle voice messages with Whisper
bot.on("message:voice", async (ctx) => {
  const supabase = createClient()
  const telegramId = ctx.from?.id || 0

  await ctx.reply("🎤 Ovoz xabari qayta ishlanmoqda...")

  try {
    // Get voice file
    const file = await ctx.api.getFile(ctx.message.voice.file_id)
    const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`

    // Download voice file
    const response = await fetch(fileUrl)
    const voiceBuffer = await response.arrayBuffer()

    // Transcribe with Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: new File([voiceBuffer], "voice.ogg", { type: "audio/ogg" }),
      model: "whisper-1",
      language: "uz",
    })

    const transcribedText = transcription.text

    // Check session state
    const session = await getSession(supabase, telegramId)

    if (session?.current_state === "awaiting_symptoms") {
      // Simulate text message with transcribed text
      await supabase
        .from("telegram_sessions")
        .update({ temp_data: { ...session.temp_data } })
        .eq("id", session.id)

      // Update the message text and process
      ctx.message.text = transcribedText
      await ctx.reply(`📝 Ovozdan matnga aylantirildi:\n\n"${transcribedText}"`)

      // Continue with patient creation
      const { data: patient, error: patientError } = await supabase
        .from("patients")
        .insert({
          full_name: session.temp_data.full_name,
          date_of_birth: session.temp_data.date_of_birth,
          gender: session.temp_data.gender,
          phone: ctx.from?.username || null,
        })
        .select()
        .single()

      if (patientError || !patient) {
        await ctx.reply("❌ Bemorni saqlashda xatolik")
        return
      }

      const { data: consultation, error: consultError } = await supabase
        .from("consultations")
        .insert({
          patient_id: patient.id,
          symptoms: transcribedText,
          source: "telegram",
        })
        .select()
        .single()

      if (consultError || !consultation) {
        await ctx.reply("❌ Konsultatsiyani saqlashda xatolik")
        return
      }

      await supabase
        .from("telegram_sessions")
        .update({
          current_state: "idle",
          patient_id: patient.id,
          temp_data: {},
        })
        .eq("id", session.id)

      await supabase.from("telegram_consultations").insert({
        session_id: session.id,
        consultation_id: consultation.id,
        original_message: transcribedText,
        voice_url: fileUrl,
      })

      await ctx.reply(`
✅ **Bemor ovoz orqali saqlandi!**

👤 **Bemor:** ${patient.full_name}
🎤 **Transkriptsiya:** ${transcribedText.substring(0, 100)}${transcribedText.length > 100 ? "..." : ""}
🆔 **ID:** ${patient.id}

Veb-interfeysda ko'rish: ${process.env.NEXT_PUBLIC_APP_URL}/patients/${patient.id}
      `, { parse_mode: "Markdown" })
    } else {
      // Just show transcription if not in registration flow
      await ctx.reply(`
📝 Ovozdan matnga aylantirildi:\n\n"${transcribedText}"\n\nBuni konsultatsiya sifatida saqlash uchun /new buyrug'ini bosing.
      `)
    }
  } catch (error) {
    console.error("Voice processing error:", error)
    await ctx.reply("❌ Ovoz xabarini qayta ishlashda xatolik. Iltimos, qayta urinib ko'ring.")
  }
})

// Webhook handler
export async function POST(req: Request) {
  try {
    const handler = webhookCallback(bot, "std/http")
    return await handler(req)
  } catch (error) {
    console.error("Telegram webhook error:", error)
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 })
  }
}

// Set webhook endpoint (development/debug only)
export async function GET() {
  if (process.env.NODE_ENV === "development") {
    const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/telegram`
    try {
      await bot.api.setWebhook(webhookUrl)
      return NextResponse.json({ message: "Webhook set", url: webhookUrl })
    } catch (error) {
      return NextResponse.json({ error: "Failed to set webhook" }, { status: 500 })
    }
  }
  return NextResponse.json({ error: "Not available in production" }, { status: 403 })
}
