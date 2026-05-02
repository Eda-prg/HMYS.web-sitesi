import React, { useState } from 'react';
import './app.css'; 
import Anket from './anket'; // YENİ: 1. Adım - Yeni yazdığımız Anket sayfasını buraya ithal ettik (import)

const App = () => { // Bileşen adını App olarak sabitledik
    
    // YENİ: 2. Adım - Hangi sayfada olduğumuzu tutan bir React Hafızası (State) oluşturduk
    const [aktifSayfa, setAktifSayfa] = useState('giris'); // Başlangıçta 'giris' ekranındayız

    // Form verileri hafızası
    const [formData, setFormData] = useState({
        token: '',
        hastaTuru: '',
        adSoyad: '',
        tcKimlik: '',
        dogumTarihi: '',
        telefon: '',
        dolduran: '',
        sosyalGuvence: '',
        yatanServis: '',
        acilBasvuruSekli: '',
        acilBasvuruNedeni: ''
    });

    const [mesaj, setMesaj] = useState({ metin: '', tur: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault(); 
        
        setMesaj({ metin: "Veriler kontrol ediliyor, lütfen bekleyin...", tur: "bilgi" });

        const toplananVeriler = {
            Token: formData.token,
            HastaTuru: formData.hastaTuru,
            AdSoyad: formData.adSoyad,
            TcKimlik: formData.tcKimlik,
            DogumTarihi: formData.dogumTarihi,
            Telefon: formData.telefon,
            AnketiDolduran: formData.dolduran,
            SosyalGuvence: formData.sosyalGuvence,
            YatanServis: formData.yatanServis,
            AcilBasvuruSekli: formData.acilBasvuruSekli,
            AcilBasvuruNedeni: formData.acilBasvuruNedeni
        };

        try {
            const response = await fetch('https://localhost:7114/scalar/v1/Home/token-dogrula', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(toplananVeriler)
            });

            if (response.ok) {
                localStorage.setItem('aktifHastaToken', formData.token);
                setMesaj({ metin: "Giriş Başarılı! Ankete yönlendiriliyorsunuz...", tur: "basarili" });
                
                setTimeout(() => {
                    // YENİ: 3. Adım - HTML'deki gibi linke gitmek yerine, React'e "Sahneyi Anket olarak değiştir" diyoruz!
                    setAktifSayfa('anket'); 
                }, 1500);
            } else {
                setMesaj({ metin: "Hata: Bilgileriniz doğrulanamadı veya Token geçersiz.", tur: "hata" });
            }
        } catch (error) {
            console.error("API Bağlantı Hatası:", error);
            setMesaj({ metin: "Sunucuya ulaşılamıyor (Bağlantı Hatası).", tur: "hata" });
        }
    };

    // =========================================================================
    // YENİ: 4. Adım - YÖNLENDİRME (ROUTER) MANTIĞI
    // Eğer hafızadaki aktifSayfa 'anket' olduysa, form kodlarını hiç okumadan
    // doğrudan Anket bileşenini (Anket.jsx) ekrana basıp bitiriyoruz.
    // =========================================================================
    if (aktifSayfa === 'anket') {
        return <Anket />; 
    }

    // Eğer aktifSayfa hala 'giris' ise klasik form ekranımızı çizmeye devam et
    return (
        <div className="giris-konteyner">
            <div className="giris-baslik">
                <h2>Hasta Memnuniyet Sistemi</h2>
                <p>Anket sorularına geçmeden önce lütfen giriş bilgilerinizi eksiksiz doldurunuz.</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="token-alani">
                    <label htmlFor="token-input">Anket Kodunuz (Token):</label>
                    <input 
                        type="text" 
                        id="token-input" 
                        name="token"
                        value={formData.token}
                        onChange={handleChange}
                        placeholder="Örn: d3b07384-d9a..." 
                        required 
                    />
                </div>

                <div className="kisisel-bilgiler">
                    <h3>Hasta Kimlik Bilgileri</h3>
                    <div className="form-grid">
                        
                        <div className="form-grup tam-genislik">
                            <label>Hizmet Alınan Birim (Hasta Türü):</label>
                            <div className="radyo-grup">
                                <label className="radyo-kutu">
                                    <input type="radio" name="hastaTuru" value="Ayakta" onChange={handleChange} required /> Ayakta Hasta
                                </label>
                                <label className="radyo-kutu">
                                    <input type="radio" name="hastaTuru" value="Yatan" onChange={handleChange} required /> Yatan Hasta
                                </label>
                                <label className="radyo-kutu">
                                    <input type="radio" name="hastaTuru" value="Acil" onChange={handleChange} required /> Acil Hasta
                                </label>
                            </div>
                        </div>

                        {formData.hastaTuru === 'Yatan' && (
                            <div className="form-grup tam-genislik acilir-kutu">
                                <label>Yattığınız Bölüm / Servis:</label>
                                <select name="yatanServis" value={formData.yatanServis} onChange={handleChange} required>
                                    <option value="" disabled>Lütfen seçiniz</option>
                                    <option value="Dahiliye">Dahiliye Servisi</option>
                                    <option value="Genel Cerrahi">Genel Cerrahi Servisi</option>
                                    <option value="Kardiyoloji">Kardiyoloji Servisi</option>
                                </select>
                            </div>
                        )}

                        {formData.hastaTuru === 'Acil' && (
                            <>
                                <div className="form-grup acilir-kutu">
                                    <label>Başvuru Şekli:</label>
                                    <select name="acilBasvuruSekli" value={formData.acilBasvuruSekli} onChange={handleChange} required>
                                        <option value="" disabled>Lütfen seçiniz</option>
                                        <option value="Ayaktan">Ayaktan (Kendi İmkanlarıyla)</option>
                                        <option value="Ambulans">Ambulans İle (112)</option>
                                    </select>
                                </div>
                                <div className="form-grup acilir-kutu">
                                    <label>Başvuru Nedeni:</label>
                                    <input type="text" name="acilBasvuruNedeni" value={formData.acilBasvuruNedeni} onChange={handleChange} placeholder="Örn: Yüksek Ateş" required />
                                </div>
                            </>
                        )}

                        <div className="form-grup">
                            <label>Ad Soyad:</label>
                            <input type="text" name="adSoyad" value={formData.adSoyad} onChange={handleChange} placeholder="Örn: Ayşe Yılmaz" required />
                        </div>
                        
                        <div className="form-grup">
                            <label>TC Kimlik No:</label>
                            <input type="text" name="tcKimlik" maxLength="11" pattern="\d{11}" value={formData.tcKimlik} onChange={handleChange} placeholder="11 Haneli TC Kimlik" required />
                        </div>

                        <div className="form-grup">
                            <label>Doğum Tarihi:</label>
                            <input type="date" name="dogumTarihi" value={formData.dogumTarihi} onChange={handleChange} required />
                        </div>
                        
                        <div className="form-grup">
                            <label>Telefon Numarası:</label>
                            <input type="tel" name="telefon" value={formData.telefon} onChange={handleChange} placeholder="05XX XXX XX XX" required />
                        </div>

                        <div className="form-grup">
                            <label>Anketi Dolduran:</label>
                            <select name="dolduran" value={formData.dolduran} onChange={handleChange} required>
                                <option value="" disabled>Lütfen seçiniz</option>
                                <option value="Hasta">Hasta (Kendisi)</option>
                                <option value="Yakini">Hasta Yakını / Refakatçi</option>
                            </select>
                        </div>
                        
                        <div className="form-grup">
                            <label>Sosyal Güvence:</label>
                            <select name="sosyalGuvence" value={formData.sosyalGuvence} onChange={handleChange} required>
                                <option value="" disabled>Lütfen seçiniz</option>
                                <option value="SGK">SGK (SSK / Bağ-Kur / Emekli Sandığı)</option>
                                <option value="Ozel">Özel Sağlık Sigortası</option>
                                <option value="Ucretli">Ücretli / Sigortasız</option>
                            </select>
                        </div>

                    </div>
                </div>

                <button type="submit" className="basla-butonu">Doğrula ve Ankete Başla</button>
                
                {mesaj.metin && (
                    <div style={{
                        marginTop: '15px', 
                        textAlign: 'center', 
                        fontWeight: 'bold',
                        color: mesaj.tur === 'hata' ? '#d32f2f' : mesaj.tur === 'basarili' ? '#2e7d32' : '#1976d2'
                    }}>
                        {mesaj.metin}
                    </div>
                )}

            </form>
        </div>
    );
};

export default App;