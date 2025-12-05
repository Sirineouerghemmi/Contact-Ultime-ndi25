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

export default async function handler(req, res) {
    // Configurer les CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
    
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    if (req.method === 'POST') {
        try {
            const { team } = req.body;
            
            if (!team) {
                return res.status(400).json({ 
                    success: false,
                    error: 'Nom du village requis' 
                });
            }
            
            const teamLower = team.toLowerCase().trim();
            const isWinner = WINNING_TEAMS.hasOwnProperty(teamLower);
            
            return res.status(200).json({
                success: true,
                team: team,
                isWinner: isWinner,
                teamData: isWinner ? WINNING_TEAMS[teamLower] : null,
                message: isWinner 
                    ? 'Par Toutatis ! Ce village est légendaire ! 🏆' 
                    : 'La résistance continue, jeune Gaulois ! ⚔️'
            });
            
        } catch (error) {
            console.error('Erreur API check-winner:', error);
            return res.status(500).json({
                success: false,
                error: 'Erreur interne du druide'
            });
        }
    } else if (req.method === 'GET') {
        // Pour obtenir la liste complète des équipes gagnantes
        return res.status(200).json({
            success: true,
            winningTeams: WINNING_TEAMS,
            count: Object.keys(WINNING_TEAMS).length,
            message: 'Voici la liste des villages légendaires !'
        });
    } else {
        return res.status(405).json({ 
            success: false,
            error: 'Méthode non autorisée' 
        });
    }
}