import React, { useState, useEffect } from 'react';
import './app.css'; // CSS dosyanı buraya bağlıyoruz

const Anket = () => {
    // 1. REACT HAFIZALARI (STATE)
    const [sorular, setSorular] = useState([]); // API'den gelecek sorular burada duracak
    const [verilenCevaplar, setVerilenCevaplar] = useState({}); // Hastanın seçtiği puanlar burada birikecek
    const [yukleniyor, setYukleniyor] = useState(true); // Ekranda "Yükleniyor" yazısını kontrol eder
    const [mesaj, setMesaj] = useState({ metin: '', tur: '' }); // Başarı/Hata mesajları

    // 2. SAYFA AÇILDIĞINDA ÇALIŞACAK KOD (useEffect)
    useEffect(() => {
        // Güvenlik: Token yoksa (hasta giriş yapmadıysa) uyar
        const token = localStorage.getItem('aktifHastaToken');
        if (!token) {
            setMesaj({ metin: "Güvenlik hatası: Giriş bilgisi bulunamadı. Lütfen giriş sayfasına dönün.", tur: "hata" });
            setYukleniyor(false);
            return;
        }

        // C# API'sinden soruları çekiyoruz (GET)
        const sorulariGetir = async () => {
            try {
                const response = await fetch('https://localhost:7114/scalar/v1/Home/sorulari-getir');
                if (!response.ok) throw new Error("Sunucudan sorular alınamadı.");
                
                const data = await response.json();
                setSorular(data);
                setYukleniyor(false);
            } catch (error) {
                console.error("Soru çekme hatası:", error);
                setMesaj({ metin: "Sorular yüklenirken bir hata oluştu. Lütfen bağlantınızı kontrol edin.", tur: "hata" });
                setYukleniyor(false);
            }
        };

        sorulariGetir();
    }, []); // Sonundaki boş dizi [], "bu kodu sadece sayfa ilk açıldığında 1 kez çalıştır" demektir

    // 3. KULLANICI PUAN SEÇTİĞİNDE ÇALIŞACAK KOD
    const handleCevapSecimi = (soruId, puan) => {
        setVerilenCevaplar(oncekiCevaplar => ({
            ...oncekiCevaplar,
            [soruId]: parseInt(puan) // Seçilen puanı o soru ID'si ile eşleştirip hafızaya atıyoruz
        }));
    };

    // 4. "CEVAPLARI KAYDET" BUTONUNA BASILDIĞINDA ÇALIŞACAK KOD (POST)
    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('aktifHastaToken');
        setMesaj({ metin: "Cevaplarınız kaydediliyor, lütfen bekleyin...", tur: "bilgi" });

        // React hafızasındaki cevapları (örnek: { "1": 5, "2": 4 }), 
        // C# API'nin beklediği liste formatına [{ Question: "1", Score: 5 }] çeviriyoruz:
        const cevaplarListesi = Object.keys(verilenCevaplar).map(soruId => ({
            Question: soruId.toString(),
            Score: verilenCevaplar[soruId]
        }));

        try {
            const KAYDET_API_ADRESI = `https://localhost:7114/scalar/v1/Home/tokenli-cevap-kaydet?token=${token}`;
            
            const response = await fetch(KAYDET_API_ADRESI, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cevaplarListesi)
            });

            if (response.ok) {
                const veri = await response.json();
                setMesaj({ metin: `🎉 ${veri.Mesaj}`, tur: "basarili" });
                
                // Başarılı olunca güvenlik için token'ı sil
                localStorage.removeItem('aktifHastaToken');
                
                // Butonu gizlemek ve formu kilitlemek için soruları temizleyebiliriz
                setSorular([]); 
            } else {
                const hataMetni = await response.text();
                setMesaj({ metin: `Hata: ${hataMetni}`, tur: "hata" });
            }
        } catch (error) {
            console.error("Kayıt hatası:", error);
            setMesaj({ metin: "Sunucu bağlantı hatası!", tur: "hata" });
        }
    };

    // 5. EKRANA ÇİZİM (RENDER) BÖLÜMÜ
    return (
        <div className="giris-konteyner" style={{ maxWidth: '800px' }}>
            <div className="giris-baslik">
                <h2>Hastanemiz Değerlendirme Anketi</h2>
                <p style={{ color: '#2e7d32', fontWeight: 'bold' }}>✔️ Kimlik Doğrulama Başarılı!</p>
                <p>Lütfen aşağıdaki soruları 1 (Çok Kötü) ile 5 (Çok İyi) arasında puanlayınız.</p>
            </div>
            
            <hr style={{ border: 0, height: '1px', background: '#e9ecef', margin: '25px 0' }} />

            {/* Mesaj Gösterim Alanı (Yükleniyor, Hata, veya Başarılı mesajları) */}
            {yukleniyor && (
                <p style={{ textAlign: 'center', color: '#1976d2', fontWeight: 'bold' }}>
                    Sorular veritabanından yükleniyor, lütfen bekleyin...
                </p>
            )}

            {mesaj.metin && (
                <div style={{
                    marginBottom: '20px', 
                    textAlign: 'center', 
                    fontWeight: 'bold',
                    padding: '10px',
                    borderRadius: '5px',
                    backgroundColor: mesaj.tur === 'hata' ? '#ffebee' : mesaj.tur === 'basarili' ? '#e8f5e9' : '#e3f2fd',
                    color: mesaj.tur === 'hata' ? '#d32f2f' : mesaj.tur === 'basarili' ? '#2e7d32' : '#1976d2'
                }}>
                    {mesaj.metin}
                </div>
            )}

            {/* Form Alanı (Sorular yüklendiyse ve hata yoksa göster) */}
            {!yukleniyor && sorular.length > 0 && (
                <form onSubmit={handleSubmit}>
                    {sorular.map((soru, index) => {
                        // C# modelindeki isimleri yakalıyoruz
                        const soruMetni = soru.soruMetni || soru.metin || soru.text || "Soru metni bulunamadı.";
                        const soruId = soru.id || index + 1;

                        return (
                            <div key={soruId} className="soru-karti acilir-kutu" style={{ animationDelay: `${index * 0.1}s` }}>
                                <p className="soru-metni">{index + 1}. {soruMetni}</p>
                                <div className="puanlama-secenekleri">
                                    {[1, 2, 3, 4, 5].map(puan => (
                                        <label key={puan}>
                                            <input 
                                                type="radio" 
                                                name={`soru_${soruId}`} 
                                                value={puan} 
                                                required
                                                onChange={(e) => handleCevapSecimi(soruId, e.target.value)}
                                            /> {puan}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    <button type="submit" className="basla-butonu" style={{ marginTop: '25px' }}>
                        Cevapları Kaydet
                    </button>
                </form>
            )}

            {/* Sorular yüklendi ama boş döndüyse */}
            {!yukleniyor && sorular.length === 0 && !mesaj.metin && (
                 <p style={{ textAlign: 'center', color: '#d32f2f' }}>Anket tamamlandı veya aktif soru bulunmuyor.</p>
            )}

        </div>
    );
};

export default Anket;