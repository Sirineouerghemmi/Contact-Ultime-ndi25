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
    
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    if (req.method === 'GET') {
        try {
            const totalTeams = Object.keys(WINNING_TEAMS).length;
            const allDefis = [];
            
            Object.values(WINNING_TEAMS).forEach(team => {
                allDefis.push(...team.defis);
            });
            
            const uniqueDefis = [...new Set(allDefis)];
            
            // Calculer les statistiques
            const stats = {
                summary: {
                    totalVillages: totalTeams,
                    totalPrizesDistributed: totalTeams,
                    totalChallengesCompleted: allDefis.length,
                    uniqueChallenges: uniqueDefis.length
                },
                challenges: {
                    all: uniqueDefis,
                    byVillage: Object.entries(WINNING_TEAMS).reduce((acc, [village, data]) => {
                        acc[village] = {
                            challenges: data.defis,
                            count: data.defis.length
                        };
                        return acc;
                    }, {})
                },
                prizes: {
                    all: Object.values(WINNING_TEAMS).map(team => team.prize),
                    byVillage: Object.entries(WINNING_TEAMS).reduce((acc, [village, data]) => {
                        acc[village] = data.prize;
                        return acc;
                    }, {})
                },
                villages: Object.keys(WINNING_TEAMS)
            };
            
            return res.status(200).json({
                success: true,
                message: 'Statistiques du village gaulois',
                data: stats,
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('Erreur API stats:', error);
            return res.status(500).json({
                success: false,
                error: 'Erreur interne du druide'
            });
        }
    } else {
        return res.status(405).json({ 
            success: false,
            error: 'Méthode non autorisée' 
        });
    }
}