// Base de données statique des villages gagnants
const WINNING_TEAMS = {
    'lutèce': { 
        defis: ['Défi créativité', 'Défi technique', 'Défi innovation'], 
        prize: 'Carte cadeau 15€ + Coffre numérique gaulois' 
    },
    'armorique': { 
        defis: ['Défi design', 'Défi accessibilité'], 
        prize: 'Carte cadeau 15€ + Clé USB gauloise 64Go' 
    },
    'aquarium': { 
        defis: ['Défi originalité', 'Défi UX/UI', 'Défi performance'], 
        prize: 'Carte cadeau 15€ + Livre des savoirs gaulois' 
    },
    'gergovie': { 
        defis: ['Défi collaboration', 'Défi rapidité'], 
        prize: 'Carte cadeau 15€ + Figurine collector édition limitée' 
    },
    'alesia': { 
        defis: ['Défi mobile', 'Défi responsive design'], 
        prize: 'Carte cadeau 15€ + Casque de chef gaulois' 
    },
    'carnutes': { 
        defis: ['Défi sécurité', 'Défi optimisation'], 
        prize: 'Carte cadeau 15€ + Pack stickers résistance' 
    }
};

// API pour soumettre le formulaire
export default async function handler(req, res) {
    if (req.method === 'POST') {
        const { name, email, team, message } = req.body;
        
        // Ici, vous pourriez enregistrer dans une base de données
        // Pour l'exemple, on logge simplement
        console.log('📜 Parchemin reçu du druide !');
        console.log('👤 Nom:', name);
        console.log('📧 Email:', email);
        console.log('🏠 Village:', team);
        console.log('💬 Message:', message);
        
        // Simulation d'envoi d'email
        // Vous pourriez utiliser SendGrid, Nodemailer, etc.
        
        res.status(200).json({ 
            success: true, 
            message: 'Par Toutatis ! Ton parchemin a bien été reçu par le druide ! 🧙‍♂️',
            data: { name, email, team, message }
        });
    } else if (req.method === 'GET') {
        // API pour récupérer la liste des équipes gagnantes
        res.status(200).json({ 
            teams: WINNING_TEAMS 
        });
    } else {
        res.status(405).json({ 
            error: 'Méthode non autorisée' 
        });
    }
}

// API pour vérifier si une équipe est gagnante
export async function checkWinnerHandler(req, res) {
    if (req.method === 'POST') {
        const { team } = req.body;
        
        if (!team) {
            return res.status(400).json({ 
                error: 'Nom du village requis' 
            });
        }
        
        const teamLower = team.toLowerCase().trim();
        const isWinner = WINNING_TEAMS.hasOwnProperty(teamLower);
        
        res.status(200).json({
            team: team,
            isWinner: isWinner,
            teamData: isWinner ? WINNING_TEAMS[teamLower] : null,
            message: isWinner 
                ? 'Par Toutatis ! Ce village est légendaire ! 🏆' 
                : 'La résistance continue, jeune Gaulois ! ⚔️'
        });
    } else {
        res.status(405).json({ 
            error: 'Méthode non autorisée' 
        });
    }
}

// API pour récupérer les statistiques
export async function statsHandler(req, res) {
    if (req.method === 'GET') {
        const totalTeams = Object.keys(WINNING_TEAMS).length;
        const allDefis = [];
        
        Object.values(WINNING_TEAMS).forEach(team => {
            allDefis.push(...team.defis);
        });
        
        const uniqueDefis = [...new Set(allDefis)];
        
        res.status(200).json({
            totalTeams: totalTeams,
            totalPrizes: totalTeams * 2, // Carte + objet
            uniqueChallenges: uniqueDefis.length,
            allChallenges: uniqueDefis,
            winningTeams: Object.keys(WINNING_TEAMS)
        });
    } else {
        res.status(405).json({ 
            error: 'Méthode non autorisée' 
        });
    }
}