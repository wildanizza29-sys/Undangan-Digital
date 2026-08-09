import React, { useState, useEffect } from 'react';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  
  // RSVP & AI Wish Formatter State
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState('Hadir');
  const [rawWish, setRawWish] = useState('');
  const [formattedWish, setFormattedWish] = useState('');
  const [isFormatting, setIsFormatting] = useState(false);
  const [wishesList, setWishesList] = useState([
    { name: 'Rian & Keluarga', status: 'Hadir', wish: 'Semoga menjadi keluarga sakinah, mawaddah, warahmah, selalu dalam lindungan Allah SWT.' },
    { name: 'Siti Rahma', status: 'Hadir', wish: 'Barakallahu lakuma wa baraka alaikuma. Happy wedding Budi & Ani!' }
  ]);

  useEffect(() => {
    const targetDate = new Date('August 17, 2026 08:00:00').getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAIFlush = async () => {
    if (!rawWish.trim()) return;
    setIsFormatting(true);

    try {
      const systemPrompt = "Anda adalah asisten pernikahan yang kreatif, puitis, dan sopan dalam bahasa Indonesia. Ubah ucapan selamat pernikahan mentah dari tamu berikut menjadi kalimat ucapan yang jauh lebih hangat, elegan, romantis, dan puitis tanpa mengubah makna aslinya. Berikan hasil akhirnya saja secara langsung tanpa teks pengantar.";
      const userQuery = `Tolong perindah ucapan ini: "${rawWish}"`;
      
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const payload = {
        contents: [{ parts: [{ text: userQuery }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] }
      };

      let response;
      let retries = 3;
      let delay = 1000;

      for (let i = 0; i < retries; i++) {
        try {
          response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (response.ok) break;
        } catch (err) {
          if (i === retries - 1) throw err;
        }
        await new Promise(res => setTimeout(res, delay));
        delay *= 2;
      }

      if (response && response.ok) {
        const result = await response.json();
        const candidate = result.candidates?.[0];
        if (candidate && candidate.content?.parts?.[0]?.text) {
          setFormattedWish(candidate.content.parts[0].text.trim());
        } else {
          setFormattedWish(rawWish);
        }
      } else {
        setFormattedWish(rawWish);
      }
    } catch (error) {
      console.error("Gagal memformat dengan AI:", error);
      setFormattedWish(rawWish);
    } finally {
      setIsFormatting(false);
    }
  };

  const handleRSVPSubmit = (e) => {
    e.preventDefault();
    if (!guestName || (!rawWish && !formattedWish)) return;
    
    const finalMessage = formattedWish || rawWish;
    setWishesList([{ name: guestName, status: attendance, wish: finalMessage }, ...wishesList]);
    setGuestName('');
    setRawWish('');
    setFormattedWish('');
    // Menggunakan custom inline alert atau feedback alih-alih window.alert
  };

  return (
    <div className="min-h-screen bg-sky-50 text-slate-800 font-sans selection:bg-sky-200">
      {/* Cover / Welcome Screen */}
      {!isOpen && (
        <div className="fixed inset-0 z-50 bg-gradient-to-br from-white via-sky-50 to-sky-100 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="absolute w-72 h-72 bg-sky-200 rounded-full blur-3xl opacity-40 -top-10 -left-10"></div>
          <div className="absolute w-80 h-80 bg-blue-100 rounded-full blur-3xl opacity-40 -bottom-10 -right-10"></div>
          
          <div className="relative z-10 max-w-md w-full bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-sky-100">
            <p className="text-xs uppercase tracking-[0.3em] text-sky-600 font-medium mb-3">Undangan Pernikahan</p>
            <h1 className="text-4xl sm:text-5xl font-serif text-slate-900 mb-2">Budi & Ani</h1>
            <p className="text-sm text-slate-500 mb-6">17 Agustus 2026</p>
            <div className="w-16 h-[1px] bg-sky-300 mx-auto mb-6"></div>
            
            <p className="text-xs text-slate-500 mb-6">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <div className="bg-sky-50 py-2 px-4 rounded-xl font-semibold text-slate-700 text-sm mb-8 border border-sky-100">
              Tamu Undangan
            </div>

            <button 
              onClick={() => { setIsOpen(true); setIsPlaying(true); }}
              className="w-full bg-gradient-to-r from-sky-400 to-sky-500 hover:from-sky-500 hover:to-sky-600 text-white font-medium py-3 px-6 rounded-full shadow-lg shadow-sky-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M12 11.5l3.375 2.25"/></svg>
              Buka Undangan
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`transition-opacity duration-1000 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        
        {/* Floating Audio Control Indicator */}
        <div className="fixed bottom-5 right-5 z-40 bg-white shadow-lg rounded-full p-3 border border-sky-100 flex items-center justify-center cursor-pointer text-sky-500 animate-bounce">
          <svg className={`w-6 h-6 ${isPlaying ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/></svg>
        </div>

        {/* Hero Section */}
        <section className="relative min-h-screen flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-sky-100 via-white to-sky-50 overflow-hidden">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-200/50 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="max-w-2xl mx-auto z-10 space-y-6">
            <span className="inline-block uppercase tracking-[0.4em] text-xs text-sky-600 bg-white/80 px-4 py-1.5 rounded-full border border-sky-100 shadow-sm">
              The Wedding of
            </span>
            <h1 className="text-5xl sm:text-7xl font-serif text-slate-900 font-bold tracking-tight">
              Budi & Ani
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto font-light leading-relaxed">
              "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri..."
            </p>
            
            {/* Countdown Box */}
            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto pt-4">
              <div className="bg-white/80 backdrop-blur border border-sky-100 p-3 rounded-2xl shadow-sm">
                <span className="block text-2xl font-bold text-sky-600">{timeLeft.days}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Hari</span>
              </div>
              <div className="bg-white/80 backdrop-blur border border-sky-100 p-3 rounded-2xl shadow-sm">
                <span className="block text-2xl font-bold text-sky-600">{timeLeft.hours}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Jam</span>
              </div>
              <div className="bg-white/80 backdrop-blur border border-sky-100 p-3 rounded-2xl shadow-sm">
                <span className="block text-2xl font-bold text-sky-600">{timeLeft.minutes}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Menit</span>
              </div>
              <div className="bg-white/80 backdrop-blur border border-sky-100 p-3 rounded-2xl shadow-sm">
                <span className="block text-2xl font-bold text-sky-600">{timeLeft.seconds}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Detik</span>
              </div>
            </div>
          </div>
        </section>

        {/* Couple Section */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-4xl mx-auto text-center space-y-12">
            <div>
              <h2 className="text-3xl font-serif font-bold text-slate-900 mb-3">Mempelai Bahagia</h2>
              <p className="text-slate-500 text-sm max-w-lg mx-auto">Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-sky-50/50 p-8 rounded-3xl border border-sky-100 shadow-sm flex flex-col items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden mb-6 shadow-inner bg-sky-200 flex items-center justify-center">
                  <div className="w-full h-full bg-gradient-to-tr from-sky-300 to-sky-400 flex items-center justify-center text-white text-3xl font-serif font-bold">B</div>
                </div>
                <h3 className="text-2xl font-serif font-bold text-slate-800 mb-1">Budi Santoso</h3>
                <p className="text-xs text-sky-600 font-medium mb-3">Putra dari Bpk. Fulan & Ibu Fulanah</p>
                <p className="text-xs text-slate-500">Jakarta Selatan</p>
              </div>

              <div className="bg-sky-50/50 p-8 rounded-3xl border border-sky-100 shadow-sm flex flex-col items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden mb-6 shadow-inner bg-sky-200 flex items-center justify-center">
                  <div className="w-full h-full bg-gradient-to-tr from-sky-300 to-sky-400 flex items-center justify-center text-white text-3xl font-serif font-bold">A</div>
                </div>
                <h3 className="text-2xl font-serif font-bold text-slate-800 mb-1">Ani Lestari</h3>
                <p className="text-xs text-sky-600 font-medium mb-3">Putri dari Bpk. Fulan & Ibu Fulanah</p>
                <p className="text-xs text-slate-500">Jakarta Selatan</p>
              </div>
            </div>
          </div>
        </section>

        {/* Event Details & Location */}
        <section className="py-20 px-6 bg-sky-50">
          <div className="max-w-4xl mx-auto text-center space-y-12">
            <h2 className="text-3xl font-serif font-bold text-slate-900">Waktu & Tempat</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-3xl border border-sky-100 shadow-sm space-y-4">
                <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-2xl mx-auto flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-800">Akad Nikah</h3>
                <p className="text-sm font-semibold text-sky-600">Senin, 17 Agustus 2026</p>
                <p className="text-xs text-slate-500">Pukul 08.00 WIB - Selesai</p>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-sky-100 shadow-sm space-y-4">
                <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-2xl mx-auto flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-800">Resepsi</h3>
                <p className="text-sm font-semibold text-sky-600">Senin, 17 Agustus 2026</p>
                <p className="text-xs text-slate-500">Pukul 11.00 WIB - 14.00 WIB</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-sky-100 shadow-sm text-center space-y-3">
              <h4 className="font-serif font-bold text-lg text-slate-800">Hutan Forest 31</h4>
              <p className="text-xs text-slate-500">Kawasan Hutan Kota, Jakarta Selatan</p>
              <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="inline-block bg-sky-500 text-white text-xs font-medium px-5 py-2.5 rounded-full hover:bg-sky-600 transition">
                Buka Google Maps
              </a>
            </div>
          </div>
        </section>

        {/* RSVP & Gemini AI Wish Formatter Section */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-xl mx-auto space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">RSVP & Ucapan</h2>
              <p className="text-xs text-slate-500">Konfirmasi kehadiran dan berikan doa restu Anda.</p>
            </div>

            <form onSubmit={handleRSVPSubmit} className="bg-sky-50/60 p-8 rounded-3xl border border-sky-100 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  value={guestName} 
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Masukkan nama Anda" 
                  className="w-full px-4 py-2.5 text-sm bg-white border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Kehadiran</label>
                <select 
                  value={attendance} 
                  onChange={(e) => setAttendance(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                >
                  <option value="Hadir">Ya, Saya akan hadir</option>
                  <option value="Tidak Hadir">Maaf, Saya berhalangan hadir</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pesan & Ucapan Mentah</label>
                <textarea 
                  rows="3" 
                  value={rawWish}
                  onChange={(e) => setRawWish(e.target.value)}
                  placeholder="Tulis ucapan santai di sini (misal: happy wedding ya, semoga langgeng)"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-sky-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                ></textarea>
              </div>

              {/* AI Wish Formatter Trigger Button */}
              <div>
                <button 
                  type="button" 
                  onClick={handleAIFlush}
                  disabled={isFormatting || !rawWish}
                  className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 text-white text-xs font-medium py-2.5 px-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                  {isFormatting ? 'Gemini AI sedang memperindah...' : '✨ Perindah Bahasa dengan Gemini AI'}
                </button>
              </div>

              {/* Formatted Wish Result Preview */}
              {formattedWish && (
                <div className="bg-purple-50 border border-purple-200 p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">Hasil AI Wish Formatter:</span>
                  <p className="text-xs text-purple-900 italic font-medium">"{formattedWish}"</p>
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-sky-500 hover:bg-sky-600 text-white font-medium py-3 rounded-xl shadow-md transition text-sm"
              >
                Kirim Ucapan & Konfirmasi
              </button>
            </form>

            {/* Wishes Display List */}
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center mb-4">Ucapan Tamu Undangan</h3>
              {wishesList.map((item, idx) => (
                <div key={idx} className="bg-sky-50/40 p-4 rounded-2xl border border-sky-100 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">{item.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${item.status === 'Hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 italic">"{item.wish}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-10 bg-slate-900 text-white text-center text-xs space-y-2">
          <p className="font-serif text-lg">Budi & Ani</p>
          <p className="text-slate-400">17 Agustus 2026 • Hutan Forest 31, Jakarta</p>
          <p className="text-[10px] text-slate-500 pt-4">Digital Wedding Invitation powered by Gemini AI</p>
        </footer>

      </div>
    </div>
  );
}