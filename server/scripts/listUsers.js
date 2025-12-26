import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import User from '../models/User.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })
if (!process.env.MONGODB_URI) {
    dotenv.config({ path: path.join(__dirname, '../../.env') })
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resto-app'

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(async () => {
        try {
            const users = await User.find({}, 'email nom prenom role')
            let content = `Trouvé ${users.length} utilisateurs:\n`
            users.forEach(u => {
                content += `- [${u.role}] ${u.email} (${u.prenom} ${u.nom})\n`
            })
            fs.writeFileSync('users_list.txt', content)
            console.log('Fichier users_list.txt créé')
        } catch (error) {
            console.error('Erreur:', error)
        } finally {
            mongoose.disconnect()
            process.exit(0)
        }
    })
    .catch((error) => {
        console.error('Erreur connexion:', error)
        process.exit(1)
    })
