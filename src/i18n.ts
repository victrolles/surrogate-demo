export const locales = { fr: 'fr-FR', en: 'en-GB' }
export type Language = keyof typeof locales

const fr = {
  title: 'Surrogate Demo · Pendule amorti',
  description: 'Simulation physique, inférence et comparaison en direct sur un pendule amorti.',
  navigation: 'Modes du laboratoire',
  language: 'Langue',
  lab: 'Laboratoire du pendule amorti',
  pages: {
    simulation: {
      title: 'Simulation physique',
      description: 'Explore l’effet des paramètres et des conditions initiales sur le mouvement.',
    },
    inference: {
      title: 'Inférence IA',
      description: 'Observe comment un modèle surrogate prédit la trajectoire, un état à la fois.',
    },
    comparison: {
      title: 'Comparaison',
      description: 'Superpose la référence physique et la prédiction IA à partir du même état initial.',
    },
  },
  status: {
    idle: 'Prêt', connecting: 'Connexion…', running: 'En cours', stopping: 'Arrêt en cours…',
    finished: 'Terminé', stopped: 'Arrêté', error: 'Erreur',
  },
  physical: 'Paramètres physiques',
  sliders: {
    duration: 'Durée', l: 'Longueur L', m: 'Masse m', b: 'Amortissement b', theta0: 'Angle initial θ₀',
  },
  scenarios: { label: 'Exemples de trajectoires', good: 'Bon accord', divergent: 'Forte divergence' },
  actions: { start: 'Lancer', restart: 'Relancer', stop: 'Arrêter', reset: 'Réinitialiser' },
  model: {
    title: 'Modèle surrogate', checkpoint: 'Checkpoint', architecture: 'Architecture', activation: 'Activation',
    parameters: 'Paramètres', step: 'Pas appris', rate: 'Taux d’apprentissage', training: 'Entraînement',
    dataset: 'Jeu d’entraînement', run: 'Run', epoch: 'époque', epochs: 'époques',
    trajectory: 'trajectoire', trajectories: 'trajectoires',
    unavailable: 'Le catalogue est indisponible.', empty: 'Aucun checkpoint disponible.',
    loading: 'Chargement des modèles…', refresh: 'Actualiser le catalogue',
  },
  coverage: {
    selected: 'Scénario sélectionné',
    labels: {
      unknown: 'Couverture inconnue', grid: 'Sur la grille', between: 'Entre les points de la grille',
      outside: 'Hors domaine', within: 'Dans le domaine',
    },
    notes: {
      unknown: 'Ce checkpoint ne documente pas son domaine d’entraînement.',
      grid: 'La combinaison figure dans la grille d’entraînement.',
      between: 'Les valeurs restent dans les bornes du dataset fixe.',
      outside: 'Ces paramètres dépassent le domaine d’entraînement.',
      within: 'Les paramètres sont dans les plages de tirage du dataset aléatoire.',
    },
    grid: 'grille', rangeSeparator: ' à ',
  },
  plots: {
    angle: 'Angle', angularVelocity: 'Vitesse angulaire', angleOverTime: 'Angle en fonction du temps',
    velocityOverTime: 'Vitesse angulaire en fonction du temps', time: 'Temps (s)',
    pendulum: 'Mouvement du pendule', pendulumAnimation: 'Animation du pendule dans le plan',
  },
  metrics: { title: 'Erreur moyenne absolue', since: 'Depuis le premier pas', angle: 'Angle θ', velocity: 'Vitesse ω' },
  errors: {
    server_busy: 'Le serveur est occupé. Réessaie dans quelques secondes.',
    model_unavailable: 'Ce modèle n’est plus disponible. Recharge le catalogue.',
    invalid_parameters: 'Paramètres de trajectoire invalides.',
    request_timeout: 'Aucune demande reçue.',
    calculation_failed: 'Le calcul a échoué. Vérifie les paramètres et le modèle.',
    disconnected: 'Connexion au serveur interrompue. Vérifie que npm run dev est actif.',
    unexpected: 'Une erreur est survenue. Réessaie.',
  },
}

export type Messages = typeof fr
export type ErrorKey = keyof Messages['errors']

const en: Messages = {
  title: 'Surrogate Demo · Damped Pendulum',
  description: 'Live physics simulation, AI inference and comparison for a damped pendulum.',
  navigation: 'Lab modes',
  language: 'Language',
  lab: 'Damped Pendulum Lab',
  pages: {
    simulation: {
      title: 'Physics Simulation',
      description: 'Explore how the parameters and initial conditions affect the motion.',
    },
    inference: {
      title: 'AI Inference',
      description: 'See how a surrogate model predicts the trajectory, one state at a time.',
    },
    comparison: {
      title: 'Comparison',
      description: 'Overlay the physics reference and the AI prediction from the same initial state.',
    },
  },
  status: {
    idle: 'Ready', connecting: 'Connecting…', running: 'Running', stopping: 'Stopping…',
    finished: 'Finished', stopped: 'Stopped', error: 'Error',
  },
  physical: 'Physical Parameters',
  sliders: { duration: 'Duration', l: 'Length L', m: 'Mass m', b: 'Damping b', theta0: 'Initial Angle θ₀' },
  scenarios: { label: 'Example trajectories', good: 'Good Agreement', divergent: 'Large Divergence' },
  actions: { start: 'Start', restart: 'Run Again', stop: 'Stop', reset: 'Reset' },
  model: {
    title: 'Surrogate Model', checkpoint: 'Checkpoint', architecture: 'Architecture', activation: 'Activation',
    parameters: 'Parameters', step: 'Learned Time Step', rate: 'Learning Rate', training: 'Training',
    dataset: 'Training Dataset', run: 'Run', epoch: 'epoch', epochs: 'epochs',
    trajectory: 'trajectory', trajectories: 'trajectories',
    unavailable: 'The model catalogue is unavailable.', empty: 'No checkpoints available.',
    loading: 'Loading models…', refresh: 'Refresh Catalogue',
  },
  coverage: {
    selected: 'Selected Scenario',
    labels: {
      unknown: 'Unknown Coverage', grid: 'On the Grid', between: 'Between Grid Points',
      outside: 'Outside the Training Domain', within: 'Within the Training Domain',
    },
    notes: {
      unknown: 'This checkpoint does not document its training domain.',
      grid: 'This combination appears in the training grid.',
      between: 'The values are within the bounds of the fixed dataset.',
      outside: 'These parameters fall outside the training domain.',
      within: 'The parameters are within the sampling ranges of the random dataset.',
    },
    grid: 'grid', rangeSeparator: ' to ',
  },
  plots: {
    angle: 'Angle', angularVelocity: 'Angular Velocity', angleOverTime: 'Angle over time',
    velocityOverTime: 'Angular velocity over time', time: 'Time (s)',
    pendulum: 'Pendulum Motion', pendulumAnimation: 'Planar pendulum animation',
  },
  metrics: { title: 'Mean Absolute Error', since: 'Since the first step', angle: 'Angle θ', velocity: 'Velocity ω' },
  errors: {
    server_busy: 'The server is busy. Try again in a few seconds.',
    model_unavailable: 'This model is no longer available. Refresh the catalogue.',
    invalid_parameters: 'Invalid trajectory parameters.',
    request_timeout: 'No request received.',
    calculation_failed: 'The calculation failed. Check the parameters and model.',
    disconnected: 'The server connection was interrupted. Check that npm run dev is running.',
    unexpected: 'Something went wrong. Try again.',
  },
}

export const translations = { fr, en }

const englishCheckpointLabels: Record<string, string> = {
  'MLP 0,5K': 'MLP 0.5K',
  'MLP 4,7K': 'MLP 4.7K',
  'MLP 4,2M': 'MLP 4.2M',
  'MLP 4,2M + perte physique': 'MLP 4.2M + physics loss',
  'MLP Medium · 1 couche': 'MLP Medium · 1 layer',
  'MLP Medium · 2 couches': 'MLP Medium · 2 layers',
}

export function checkpointLabel(label: string, language: Language) {
  return language === 'en' && Object.hasOwn(englishCheckpointLabels, label) ? englishCheckpointLabels[label] : label
}

export function trajectoryError(code: string | undefined, message: string): ErrorKey {
  const keys = Object.keys(fr.errors) as ErrorKey[]
  // Older servers send only the French message.
  return keys.find(key => key === code) ?? keys.find(key => fr.errors[key] === message) ?? 'unexpected'
}
