import { useCallback, useEffect, useRef, useState } from 'react'
import { isSpeechSynthesisSupported, pickEnglishVoice } from '@/services/speech'

/** 浏览器语音朗读单词：自动取消上一条朗读，卸载时清理 */
export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [supported] = useState(() => isSpeechSynthesisSupported())
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    return () => {
      if (!isSpeechSynthesisSupported()) return
      utteranceRef.current = null
      window.speechSynthesis.cancel()
    }
  }, [])

  const stop = useCallback(() => {
    if (!isSpeechSynthesisSupported()) return
    utteranceRef.current = null
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  const speak = useCallback((text: string): boolean => {
    if (!isSpeechSynthesisSupported()) return false
    const trimmed = text.trim()
    if (!trimmed) return false

    const synth = window.speechSynthesis
    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(trimmed)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    const voice = pickEnglishVoice(synth.getVoices())
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    }

    const finish = () => {
      if (utteranceRef.current !== utterance) return
      utteranceRef.current = null
      setIsSpeaking(false)
    }
    utterance.onstart = () => {
      if (utteranceRef.current === utterance) setIsSpeaking(true)
    }
    utterance.onend = finish
    utterance.onerror = finish

    utteranceRef.current = utterance
    try {
      synth.speak(utterance)
    } catch (error) {
      console.error('[speech] 启动语音朗读失败', error)
      utteranceRef.current = null
      setIsSpeaking(false)
      return false
    }
    return true
  }, [])

  return { supported, isSpeaking, speak, stop }
}
