const { MongoClient } = require('mongodb');

// BURAYA MONGODB ATLAS'TAN ALDIĞIN LİNKİ YAPIŞTIR
// (Gerçek projelerde bu link Vercel Environment Variables kısmına yazılır)
const MONGODB_URI = "mongodb+srv://alprydkhsp_db_user:<db_password>@cluster0.fqjz3ub.mongodb.net/?appName=Cluster0";

let cachedClient = null;

export default async function handler(req, res) {
    // Sadece POST isteklerini kabul et
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST istekleri kabul edilir.' });
    }

    const { email, password } = req.body;

    try {
        // Veritabanına bağlan (Daha önce bağlanıldıysa önbellektekini kullan)
        if (!cachedClient) {
            cachedClient = await MongoClient.connect(MONGODB_URI);
        }
        const db = cachedClient.db('benimProjem'); // Veritabanı adı
        const usersCollection = db.collection('users'); // Tablo (Koleksiyon) adı

        // Veritabanında bu emaile sahip kullanıcıyı bul
        const user = await usersCollection.findOne({ email: email });

        if (!user) {
            return res.status(401).json({ error: 'Kullanıcı bulunamadı.' });
        }

        // Şifre kontrolü (Gerçek projelerde bcrypt ile şifrelenmiş (hash) hali karşılaştırılır)
        if (user.password === password) {
            return res.status(200).json({ message: 'Giriş Başarılı!' });
        } else {
            return res.status(401).json({ error: 'Hatalı şifre.' });
        }

    } catch (error) {
        return res.status(500).json({ error: 'Veritabanı bağlantı hatası.' });
    }
}