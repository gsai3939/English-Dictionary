import { useEffect, useMemo } from "react";
import Result from "./Result";
import "/node_modules/@fortawesome/fontawesome-free/css/all.min.css";
import { useState } from "react";
const synth=window.speechSynthesis;
const App = () => {
  console.log(synth.getVoices());
  const voices=useMemo(()=>synth.getVoices(),[])
  const [voiceSelected,setVoiceSelected]=useState("Google US English")
  const [text, setText]=useState("")
  const [isSpeaking, setIsSpeaking]=useState("")
  const [meanings, setMeanings]=useState([])
  const [phonetics, setPhonetics]=useState([])
  const [word, setWord]=useState("")
  const [error, setError]=useState("")

  const dictionaryApi = async (text) => {
    if (!text.trim()) return; // Prevent empty API calls
    
    let url = `https://api.dictionaryapi.dev/api/v2/entries/en/${text}`;
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Word "${text}" not found (Error ${response.status})`);
      }
      const result = await response.json();
      console.log(result);
      setMeanings(result[0].meanings)
      setPhonetics(result[0].phonetics)
      setWord(result[0].word)
      setError(error)
    } catch (error) {
      console.error("Error fetching data:", error.message);
    }
  };
  const reset=()=>{
    setIsSpeaking("")
    setError("")
    setMeanings([])
    setPhonetics([])
    setWord("")
  }
  
  useEffect(() => {
    if (!text.trim()) return reset(); // Ensure text is not empty
    const debounce=setTimeout(()=>{
      dictionaryApi(text);
    },1000)
    return ()=>clearTimeout(debounce)
    
  }, [text]);
  


  const startSpeech=(text)=>{
    const utterance=new SpeechSynthesisUtterance(text)
    const voice=voices.find(voice=>voice.name===voiceSelected)
    utterance.voice=voice;
    synth.speak(utterance)
  }
  const handleSpeech=()=>{
    if(!text.trim())return;
    if(!synth.speaking){
      startSpeech(text)
      setIsSpeaking("speak")
    }
    else{
      synth.cancel()
    }
    setInterval(()=>{
      if(!synth.speaking){
        setIsSpeaking("")
      }
    },100)
  }
  return (
    <div className="container">
      <h1>English Dictionary</h1>

      <form>
        <div className="row">
          <textarea name="" id="" cols="30" rows="4" placeholder="Enter Text" value={text} onChange={e=>setText(e.target.value)}/>
        
        <div className="voices-icons">
          <div className="select-voices">
            <select value={voiceSelected} onChange={e=>setVoiceSelected(e.target.value)}>
              {voices.map( voice=>(<option key={voice.name} value={voice.name}>{voice.name}</option> ))}
            </select>
          </div>
          <i className={`fa-solid fa-volume-high ${isSpeaking} `} onClick={handleSpeech}></i>
        </div>
      </div>
      </form>
      {(text.trim()!==""&& !error)&&
      <Result word={word} phonetics={phonetics} meanings={meanings} setText={setText}/>}
    </div>
  )
}

export default App
