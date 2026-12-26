/** 浏览器语音合成封装：优先英文语音，不依赖付费 API */
export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  )
}

/** 从浏览器可用语音中挑选英文语音：优先美式，其次英式，再其次任意英文 */
export function pickEnglishVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const englishVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  if (englishVoices.length === 0) return null
  return (
    englishVoices.find((voice) => voice.lang.toLowerCase() === 'en-us' && voice.default) ??
    englishVoices.find((voice) => voice.lang.toLowerCase() === 'en-us') ??
    englishVoices.find((voice) => voice.lang.toLowerCase() === 'en-gb') ??
    englishVoices[0] ??
    null
  )
}
