const { MailerSend, EmailParams, Sender, Recipient } = require('mailersend');
const dotenv = require('dotenv');
dotenv.config();

const mailersend = new MailerSend({
  apiKey: process.env.MAILERSEND_API_KEY,
});

async function testMailerSend() {
  console.log('--- TESTING MAILERSEND EMAIL ---');
  console.log('API Key:', process.env.MAILERSEND_API_KEY ? 'TERSEDIA' : 'KOSONG');
  
  try {
    // PENTING: Ganti dengan trial email dari MailerSend (contoh: info@trial-xxx.mlsender.net)
    const sentFrom = new Sender("info@test-ywj2lpn5wzkg7oqz.mlsender.net", "SNAP Productivity");
    
    // Ganti dengan email apa saja yang ingin dites
    const targetEmail = "nelvin.claudius06@gmail.com"; 
    
    const recipients = [
      new Recipient(targetEmail, "Pengguna SNAP")
    ];

    const emailParams = new EmailParams()
      .setFrom(sentFrom)
      .setTo(recipients)
      .setSubject("SNAP Test Email via MailerSend")
      .setHtml("<p>Koneksi MailerSend Berhasil!</p>");

    const response = await mailersend.email.send(emailParams);

    console.log('\n✅ MAIL SUCCESS! Respon dari MailerSend:', response);
  } catch (error) {
    console.error('\n❌ MAILERSEND ERROR:', error.body ? error.body : error.message);
    if (error.body && error.body.message.includes('domain')) {
      console.log('\nANALISIS: Email pengirim (From) salah atau tidak sesuai dengan domain di akun Anda.');
      console.log('SARAN: Cek dashboard MailerSend Anda, pastikan email pengirim sesuai dengan domain yang diberikan (biasanya info@trial-xxxxx.mlsender.net).');
    }
  }
}

testMailerSend();
