// Theme word lists for WORDBREW. Every word here is a real English word that
// fits its theme, 3 to 8 letters long. The rack is dealt from these lists, so
// every round is guaranteed solvable, and brewing one of them earns the
// theme bonus. Words are stored lowercase; the game uppercases them.
export const THEME_WORDS = {
  ocean: [
    'sea', 'wave', 'tide', 'foam', 'salt', 'coral', 'shell', 'shark', 'whale',
    'dolphin', 'octopus', 'squid', 'crab', 'lobster', 'shrimp', 'oyster',
    'pearl', 'sand', 'beach', 'coast', 'island', 'lagoon', 'reef', 'kelp',
    'plankton', 'current', 'storm', 'sail', 'anchor', 'harbor', 'pirate',
    'treasure', 'diver', 'snorkel', 'surf', 'sailor', 'captain', 'mermaid',
    'abyss', 'trench', 'marine', 'splash', 'bubble', 'nautilus', 'seal',
    'otter', 'penguin', 'turtle', 'jelly', 'starfish', 'seahorse',
  ],
  sky: [
    'sky', 'cloud', 'rain', 'wind', 'storm', 'thunder', 'bolt', 'sun',
    'moon', 'star', 'comet', 'planet', 'orbit', 'rocket', 'pilot', 'plane',
    'eagle', 'falcon', 'hawk', 'owl', 'crow', 'sparrow', 'feather', 'wing',
    'soar', 'glide', 'float', 'breeze', 'gale', 'cyclone', 'rainbow',
    'sunset', 'sunrise', 'dawn', 'dusk', 'horizon', 'aurora', 'meteor',
    'eclipse', 'cosmos', 'galaxy', 'nebula', 'orbiter', 'balloon', 'kite',
    'chute', 'copter', 'airplane', 'runway', 'hangar', 'altitude',
  ],
  forest: [
    'tree', 'oak', 'pine', 'maple', 'birch', 'cedar', 'willow', 'acorn',
    'leaf', 'leaves', 'branch', 'root', 'bark', 'moss', 'fern', 'mushroom',
    'forest', 'woods', 'trail', 'grove', 'canopy', 'shadow', 'deer', 'fox',
    'wolf', 'bear', 'rabbit', 'squirrel', 'owl', 'wren', 'badger',
    'beaver', 'otter', 'stream', 'brook', 'pond', 'clearing', 'meadow',
    'flower', 'bluebell', 'thistle', 'nettle', 'bramble', 'hazel',
    'chestnut', 'walnut', 'almond', 'pecan', 'sapling', 'seedling', 'timber',
  ],
  kitchen: [
    'cook', 'bake', 'fry', 'boil', 'steam', 'roast', 'grill', 'toast',
    'soup', 'stew', 'sauce', 'spice', 'pepper', 'salt', 'sugar', 'honey',
    'butter', 'cream', 'cheese', 'bread', 'flour', 'yeast', 'oven', 'stove',
    'kettle', 'skillet', 'apron', 'recipe', 'menu', 'dinner', 'lunch',
    'brunch', 'snack', 'dessert', 'cake', 'pie', 'cookie', 'muffin',
    'pasta', 'noodle', 'rice', 'potato', 'onion', 'garlic', 'ginger',
    'cinnamon', 'vanilla', 'cocoa', 'caramel', 'platter', 'napkin',
  ],
  space: [
    'star', 'planet', 'comet', 'meteor', 'asteroid', 'galaxy', 'nebula',
    'quasar', 'pulsar', 'cosmos', 'orbit', 'rocket', 'shuttle', 'capsule',
    'spaceman', 'gravity', 'vacuum', 'eclipse', 'solstice',
    'equinox', 'station', 'lens', 'scope', 'crater', 'lunar',
    'solar', 'stellar', 'cosmic', 'martian', 'venus', 'jupiter', 'saturn',
    'mercury', 'neptune', 'uranus', 'pluto', 'titan', 'europa', 'mars',
    'phobos', 'deimos', 'apollo', 'gemini', 'voyager', 'pioneer', 'lander',
    'rover', 'probe', 'module', 'thruster', 'booster', 'launch', 'mission',
  ],
  garden: [
    'rose', 'tulip', 'daisy', 'lily', 'violet', 'orchid', 'jasmine',
    'lavender', 'dahlia', 'marigold', 'petunia', 'begonia', 'peony',
    'garden', 'flower', 'petal', 'stem', 'leaf', 'bloom', 'blossom',
    'seed', 'sprout', 'soil', 'compost', 'water', 'rake', 'hose',
    'shovel', 'trowel', 'prune', 'harvest', 'tomato', 'carrot', 'lettuce',
    'cucumber', 'pumpkin', 'zucchini', 'pepper', 'onion', 'garlic',
    'basil', 'mint', 'thyme', 'sage', 'rosemary', 'parsley', 'cilantro',
    'cherry', 'peach', 'plum', 'apple', 'pear', 'grape', 'berry',
  ],
};

// The full set of theme words across all themes, for quick membership checks.
export const ALL_THEME_WORDS = new Set(
  Object.values(THEME_WORDS).flat(),
);
