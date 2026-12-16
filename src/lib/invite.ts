/** Public address of the app. Invite links point here. */
export const APP_URL = "https://sypotify.vercel.app/";

/** The link people share. Just the home page for now; add a ?ref= later when invites are tracked. */
export function inviteLink() {
  return APP_URL;
}

/** The text sent alongside the link, written as if from the inviter. */
export function inviteMessage(inviterName: string) {
  const name = inviterName.trim() || "یکی از دوستات";
  return `${name} تو رو به سایپوتیفای دعوت کرده 🎧
یه جمع از ایرانی‌هایی که اسپاتیفای گوش می‌دن. بیا اینجا آهنگ‌هاتو به اشتراک بذار و ببین بقیه چی گوش می‌دن.`;
}

/** Message and link together, ready to paste anywhere. */
export function inviteText(inviterName: string) {
  return `${inviteMessage(inviterName)}\n\n${inviteLink()}`;
}
