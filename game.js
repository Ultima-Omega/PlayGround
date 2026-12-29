// Starfall Isles — a complete open-world deck-dueling RPG starring Ultima (age 25)
(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // DOM & persistence
  // ---------------------------------------------------------------------------
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const canvas = $('#world'), ctx = canvas.getContext('2d');
  const mini = $('#minimap'), miniCtx = mini.getContext('2d');
  const backdrop = $('#modalBackdrop'), modal = $('#modal');
  const SAVE_KEY = 'starfall-isles-save-v4';
  const TAU = Math.PI * 2;
  const WORLD_W = 2200, WORLD_H = 1500;

  // ---------------------------------------------------------------------------
  // Cards, decks, and archetypes
  // ---------------------------------------------------------------------------
  const cardPool = [
    {name:"Gravekeeper's Spy", type:'monster', rarity:'Rare', stars:4, atk:1500, cost:2, icon:'◉', theme:'grave', desc:'A steady spellcaster who anchors the Gravekeeper front line.'},
    {name:"Gravekeeper's Guard", type:'monster', rarity:'Rare', stars:4, atk:1300, cost:2, icon:'♜', theme:'grave', desc:'Reliable defender of Necrovalley.'},
    {name:"Gravekeeper's Recruiter", type:'monster', rarity:'Common', stars:3, atk:1150, cost:1, icon:'♟', theme:'grave', desc:'Low-cost Gravekeeper that keeps the deck moving.'},
    {name:"Gravekeeper's Priestess", type:'monster', rarity:'Rare', stars:5, atk:1800, cost:3, icon:'♀', theme:'grave', desc:'A high-pressure Gravekeeper attacker.'},
    {name:'Necrovalley', type:'spell', rarity:'Epic', stars:0, atk:0, cost:2, icon:'▥', theme:'grave', effect:{kind:'field', theme:'grave', bonus:400}, desc:'Field Spell: all Gravekeepers gain +400 ATK while this is active.'},
    {name:"Gravekeeper's Inscription", type:'spell', rarity:'Rare', stars:0, atk:0, cost:1, icon:'ᚷ', theme:'grave', effect:{kind:'draw', n:2}, desc:'Draw 2 cards.'},
    {name:"Gravekeeper's Trap", type:'trap', rarity:'Rare', stars:0, atk:0, cost:2, icon:'✦', theme:'grave', effect:{kind:'destroyStrongest'}, desc:'Destroy the opponent’s strongest monster.'},
    {name:'Toon Summoned Skull', type:'monster', rarity:'Epic', stars:6, atk:2400, cost:3, icon:'☻', theme:'toon', desc:'A playful, powerful Toon striker.'},
    {name:'Toon Table of Contents', type:'spell', rarity:'Rare', stars:0, atk:0, cost:1, icon:'▤', theme:'toon', effect:{kind:'draw', n:2}, desc:'Draw 2 cards.'},
    {name:'Toon Page-Flip', type:'spell', rarity:'Common', stars:0, atk:0, cost:2, icon:'◧', theme:'toon', effect:{kind:'summonTheme', theme:'toon'}, desc:'Special Summon your strongest Toon monster from the deck.'},
    {name:'Toon Defense', type:'trap', rarity:'Common', stars:0, atk:0, cost:1, icon:'♢', theme:'toon', effect:{kind:'shield', n:1, heal:300}, desc:'Gain a shield against the next attack and restore 300 LP.'},
    {name:'Blue-Eyes Toon Dragon', type:'monster', rarity:'Legendary', stars:8, atk:3000, cost:5, icon:'🐉', theme:'toon', desc:'The crown jewel of a Toon deck.'},
    {name:'Red-Eyes Toon Dragon', type:'monster', rarity:'Epic', stars:7, atk:2500, cost:4, icon:'👁', theme:'toon', desc:'A 2500 ATK Toon dragon.'},
    {name:"Gravekeeper's Vassal", type:'monster', rarity:'Common', stars:2, atk:1000, cost:1, icon:'◆', theme:'grave', onSummon:{kind:'burn', n:300}, desc:'On Summon: deal 300 damage to the opponent.'},
    {name:'Toon Bookmark', type:'spell', rarity:'Common', stars:0, atk:0, cost:1, icon:'⌑', theme:'toon', effect:{kind:'field', theme:'toon', bonus:400}, desc:'Activate Toon World: all Toons gain +400 ATK.'},
    {name:"Gravekeeper's Commandant", type:'monster', rarity:'Rare', stars:4, atk:1500, cost:2, icon:'♞', theme:'grave', onSummon:{kind:'field', theme:'grave', bonus:400}, desc:'On Summon: activate Necrovalley.'},
    {name:"Gravekeeper's Descendant", type:'monster', rarity:'Rare', stars:4, atk:1700, cost:2, icon:'♕', theme:'grave', onSummon:{kind:'destroyStrongest'}, desc:'On Summon: destroy the opponent’s strongest monster.'},
    {name:'Toon Masked Sorcerer', type:'monster', rarity:'Rare', stars:4, atk:1100, cost:2, icon:'♠', theme:'toon', onSummon:{kind:'draw', n:1}, desc:'On Summon: draw 1 card.'},
    {name:'Toon Gemini Elf', type:'monster', rarity:'Rare', stars:4, atk:1900, cost:2, icon:'♣', theme:'toon', desc:'An efficient 1900 ATK Toon attacker.'},
    {name:'Toon Cyber Dragon', type:'monster', rarity:'Epic', stars:5, atk:2200, cost:3, icon:'⚙', theme:'toon', desc:'A 2200 ATK Toon machine.'},
    {name:"Gravekeeper's Ambush", type:'spell', rarity:'Rare', stars:0, atk:0, cost:2, icon:'◈', theme:'grave', effect:{kind:'buff', theme:'grave', amount:400}, desc:'All Gravekeepers gain +400 ATK for the duel.'},
    {name:'Toon Rollback', type:'spell', rarity:'Rare', stars:0, atk:0, cost:2, icon:'↻', theme:'toon', effect:{kind:'buff', theme:'toon', amount:500}, desc:'All Toons gain +500 ATK for the duel.'},
    {name:'Relic Draw', type:'spell', rarity:'Rare', stars:0, atk:0, cost:1, icon:'✧', theme:'generic', effect:{kind:'draw', n:2}, desc:'Draw 2 cards. Fits either deck.'},
    {name:'Starlight Charity', type:'spell', rarity:'Rare', stars:0, atk:0, cost:2, icon:'✺', theme:'generic', effect:{kind:'draw', n:2, heal:300}, desc:'Draw 2 cards and restore 300 LP.'},
    {name:"Harpie's Feather Duster", type:'spell', rarity:'Epic', stars:0, atk:0, cost:3, icon:'❖', theme:'generic', effect:{kind:'destroyAllEnemy'}, desc:'Destroy every monster the opponent controls.'},
    {name:'Mirror Force', type:'trap', rarity:'Epic', stars:0, atk:0, cost:3, icon:'◇', theme:'generic', effect:{kind:'shield', n:1, destroyStrongest:true}, desc:'Gain a shield and destroy the opponent’s strongest monster.'},
    {name:'Dark Magician', type:'monster', rarity:'Legendary', stars:7, atk:2500, cost:4, icon:'♦', theme:'magic', desc:'The ultimate wizard in attack and defense.'},
    {name:'Dark Magician Girl', type:'monster', rarity:'Epic', stars:6, atk:2000, cost:3, icon:'✩', theme:'magic', desc:'A bright spellcaster who grows with the duel.'},
    {name:'Summoned Skull', type:'monster', rarity:'Rare', stars:6, atk:2400, cost:3, icon:'♨', theme:'magic', desc:'A powerful fiend-summoner.'},
    {name:'Celtic Guardian', type:'monster', rarity:'Rare', stars:4, atk:1400, cost:2, icon:'⚔', theme:'warrior', desc:'A swift elven swordsman.'},
    {name:'Red-Eyes Black Dragon', type:'monster', rarity:'Epic', stars:7, atk:2400, cost:4, icon:'♠', theme:'dragon', desc:'A ferocious black dragon.'},
    {name:'Blue-Eyes White Dragon', type:'monster', rarity:'Legendary', stars:8, atk:3000, cost:5, icon:'♛', theme:'dragon', desc:'A legendary engine of raw power.'},
    {name:'Harpie Lady', type:'monster', rarity:'Rare', stars:4, atk:1300, cost:2, icon:'❥', theme:'wind', desc:'A graceful winged duelist.'},
    {name:'Harpie Lady Sisters', type:'monster', rarity:'Epic', stars:6, atk:2100, cost:4, icon:'♬', theme:'wind', desc:'Three Harpie sisters attacking as one.'},
    {name:'Time Wizard', type:'monster', rarity:'Rare', stars:2, atk:500, cost:1, icon:'⏳', theme:'magic', onSummon:{kind:'burn', n:300}, desc:'On Summon: deal 300 damage with a time trick.'},
    {name:'Dark Magical Circle', type:'spell', rarity:'Rare', stars:0, atk:0, cost:2, icon:'◎', theme:'magic', effect:{kind:'destroyStrongest'}, desc:'Destroy the opponent’s strongest monster.'},
    {name:'Mystic Space Typhoon', type:'spell', rarity:'Rare', stars:0, atk:0, cost:2, icon:'☄', theme:'generic', effect:{kind:'destroyStrongest'}, desc:'Destroy the opponent’s strongest monster.'},
    {name:'Toon World', type:'spell', rarity:'Epic', stars:0, atk:0, cost:2, icon:'☁', theme:'toon', effect:{kind:'field', theme:'toon', bonus:400}, desc:'Field Spell: all Toons gain +400 ATK while this is active.'},
    {name:'Sealed Apocrypha', type:'spell', rarity:'Legendary', stars:0, atk:0, cost:3, icon:'⛧', theme:'generic', effect:{kind:'destroyAllEnemy'}, desc:'A forbidden card. Destroy all opponent monsters. Cannot be bought.'},
    {name:'Tidebound Oracle', type:'monster', rarity:'Epic', stars:6, atk:2100, cost:3, icon:'☽', theme:'magic', onSummon:{kind:'draw', n:1}, desc:'A memory-keeper of the Drowned Archive. On Summon: draw 1 card.'},
    {name:'Harbor Sentinel', type:'monster', rarity:'Epic', stars:5, atk:2000, cost:3, icon:'⚓', theme:'warrior', desc:'A steadfast guardian sworn to keep the harbor lamps burning.'},
    {name:'Starfall Covenant', type:'spell', rarity:'Legendary', stars:0, atk:0, cost:2, icon:'✶', theme:'generic', effect:{kind:'field', theme:'all', bonus:300}, desc:'Field Spell: all of Ultima’s monsters gain +300 ATK. A promise written across the tide.'},
    {name:'Solid Vision Prototype Ω', type:'monster', rarity:'Legendary', stars:8, atk:3200, cost:5, icon:'⌁', theme:'dragon', desc:'KaibaCorp’s experimental hologram dragon, earned only by surviving the Sky-Tower boss simulator.'}
  ];

  const THEME_DECKS = {
    grave:[0,1,2,3,4,5,6,13,15,16,20,21,22],
    toon:[7,8,9,10,11,12,14,17,18,19,21,22,37,23],
    reserve:[2,13,17,9,10,23,8,18,29,34,22],
    magic:[26,27,28,34,35,36,23,24,6,22],
    dragon:[30,31,29,28,36,25,23,24,22],
    wind:[32,33,28,36,23,25,34,22],
    warrior:[29,28,30,34,36,23,25,24,22],
    rare:[30,31,26,28,36,25,24,34,23,22,38],
    tide:[39,30,28,36,23,24,22,34,25,17,29],
    crown:[41,26,31,24,28,36,25,22,23,30,34]
  };
  const DECKS = {
    grave:{name:'Gravekeeper Covenant', subtitle:'Necrovalley control • Turn 1 field',
      starter:[0,1,2,3,4,5,6,13,15,16]},
    toon:{name:'Toon Kingdom', subtitle:'Toon tempo • Turn 1 Toon World',
      starter:[7,8,9,10,12,14,17,18,37]}
  };
  const STARTING_CARDS = [...new Set([...DECKS.grave.starter, ...DECKS.toon.starter])];
  const SHOP_CARDS = [
    {id:11, price:180}, {id:19, price:95}, {id:20, price:70}, {id:21, price:70},
    {id:22, price:80}, {id:23, price:85}, {id:24, price:150}, {id:25, price:135},
    {id:36, price:80}, {id:38, price:9999, forbidden:true}
  ].filter(x => !x.forbidden);

  // ---------------------------------------------------------------------------
  // World data
  // ---------------------------------------------------------------------------
  const npcs = [
    {id:'yugi', name:'Yugi Muto', title:'Friend • Keeper of the Puzzle', x:840, y:1060, color:'#7d6fd0', art:'♟', theme:'magic',
      passive:{name:'Heart of the Cards', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:90, rewardCard:26,
      unique:'“You listened when I needed a friend. That matters more than any title.”'},
    {id:'mira', name:'Mira', title:'Harbor Cartographer • Age 25', x:1020, y:1120, color:'#f0b27b', art:'✧', theme:'toon', partner:'mira', age:25,
      passive:{name:'Harbor Resolve', type:'lp', value:400, desc:'Starts with +400 LP.'}, rewardMoney:85, rewardCard:19,
      unique:'“The harbor looks different when someone is waiting to share it with you.”'},
    {id:'ivy', name:'Ivy', title:'Card Shop Proprietor • Duelist', x:690, y:1000, color:'#dfc56f', art:'▤', theme:'toon', shop:true,
      passive:{name:'Deal Maker', type:'energy', value:1, desc:'Gains +1 energy every turn.'}, rewardMoney:85, rewardCard:21,
      unique:'“Coins for cards, cards for stories. I’m glad to see you earning both.”'},
    {id:'rowan', name:'Rowan', title:'Gravekeeper Trialist', x:1420, y:1100, color:'#82b59c', art:'◉', theme:'grave', lock:'grave',
      passive:{name:'Tomb Discipline', type:'atk', value:100, desc:'Gravekeeper monsters gain +100 ATK.'}, rewardMoney:95, rewardCard:16,
      unique:'“Necrovalley rewards patience. You wear that patience well.”'},
    {id:'jax', name:'Jax', title:'Toon Showcase Duelist', x:420, y:1100, color:'#d9a866', art:'☻', theme:'toon', lock:'toon',
      passive:{name:'Ink Momentum', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:95, rewardCard:18,
      unique:'“Every grin in Toon World hides a plan. I respect that.”'},
    {id:'sol', name:'Sol', title:'Watchman of the Pines', x:1620, y:840, color:'#8b96a4', art:'♜', theme:'grave',
      passive:{name:'Old Watch', type:'lp', value:300, desc:'Starts with +300 LP.'}, rewardMoney:95, rewardCard:15,
      unique:'“I have watched many duelists cross the island. You leave a quieter kind of mark.”'},
    {id:'mai', name:'Mai Valentine', title:'Harpie Duelist • Adult', x:470, y:760, color:'#d9909f', art:'♠', theme:'wind', adult:true,
      passive:{name:'Harpie’s Wind', type:'atk', value:150, desc:'All monsters gain +150 ATK.'}, rewardMoney:100, rewardCard:33,
      unique:'“You’re not the same duelist who stepped off the ferry. Good. Winning should change you.”'},
    {id:'tea', name:'Tea Gardner', title:'Harbor Duelist • Adult', x:900, y:600, color:'#8bb9a1', art:'✧', theme:'magic', adult:true,
      passive:{name:'Cheerful Heart', type:'lp', value:300, desc:'Starts with +300 LP.'}, rewardMoney:90, rewardCard:23,
      unique:'“I’m glad Yugi has another friend he can count on. And you duel pretty well too!”'},
    {id:'serenity', name:'Serenity Wheeler', title:'Harbor City Support Duelist • Adult', x:560, y:690, color:'#e59ca9', art:'♡', theme:'magic', adult:true,
      passive:{name:'Steady Courage', type:'lp', value:300, desc:'Starts with +300 LP.'}, rewardMoney:90, rewardCard:23,
      unique:'“I spent so long thinking courage meant never being scared. Joey helped me see it can mean asking for a hand.”'},
    {id:'ishizu', name:'Ishizu Ishtar', title:'Tomb Keeper • Adult', x:1770, y:700, color:'#90bcae', art:'☥', theme:'grave', adult:true,
      passive:{name:'Tombkeeper’s Insight', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:105, rewardCard:16,
      unique:'“A vision is not a command. The future changes when people choose to care for one another.”'},
    {id:'joey', name:'Joey Wheeler', title:'Lucky Duelist', x:760, y:880, color:'#e0b16e', art:'★', theme:'warrior',
      passive:{name:'Lucky Dice', type:'atk', value:100, desc:'All monsters gain +100 ATK.'}, rewardMoney:90, rewardCard:29,
      unique:'“Not bad at all! Next time I’ll bring an even better hand.”'},
    {id:'tristan', name:'Tristan Taylor', title:'Steady Duelist', x:1010, y:780, color:'#93b6a4', art:'♞', theme:'warrior',
      passive:{name:'Steady Guard', type:'shield', value:1, desc:'Starts each duel with a damage shield.'}, rewardMoney:85, rewardCard:25,
      unique:'“You stand your ground. That’s worth something around here.”'},
    {id:'whimsy', name:'Whimsy', title:'Toon Spirit • Adult • Ultima’s Bond', x:1360, y:520, color:'#f0a3b0', art:'☼', theme:'toon', partner:'whimsy', spirit:true, lock:'toon',
      passive:{name:'Inkstep', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:100, rewardCard:11,
      unique:'“You can see me. That means the bond between us is real, not just a card in a sleeve.”'},
    {id:'necrova', name:'Necrova', title:'Gravekeeper Spirit • Adult • Ultima’s Bond', x:1460, y:340, color:'#8fc3b0', art:'☥', theme:'grave', partner:'necrova', spirit:true, lock:'grave',
      passive:{name:'Necrovalley Oath', type:'lp', value:500, desc:'Starts with +500 LP.'}, rewardMoney:100, rewardCard:16,
      unique:'“Only you hear the valley breathe. I do not take that trust lightly.”'},
    {id:'pegasus', name:'Pegasus Crawford', title:'Lord of the Old Estate', x:1840, y:520, color:'#c18ea9', art:'◉', theme:'toon', story:true,
      passive:{name:'Toon Eye', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:120, rewardCard:11,
      unique:'“I wanted the Millennium Items for myself once. You proved a friend is worth more than a prize.”'},
    {id:'hunter', name:'Hooded Rare Hunter', title:'Shadow Game only • Stakes your deck', x:360, y:470, color:'#7f7d9b', art:'☠', theme:'rare', shadowTier:'normal',
      passive:{name:'Rare Greed', type:'energy', value:1, desc:'Gains +1 energy every turn.'}, rewardMoney:180, rewardCard:24,
      unique:'“I remember your deck. I could almost taste the victory.”'},
    {id:'special', name:'Arcana, Special Rare Hunter', title:'High-stakes Shadow Game only', x:1820, y:980, color:'#b37c9c', art:'♛', theme:'rare', shadowTier:'special',
      passive:{name:'Arcana’s Gamble', type:'atk', value:200, desc:'All monsters gain +200 ATK.'}, rewardMoney:350, rewardCard:31,
      unique:'“The best prizes always carry the sharpest edge.”'},
    {id:'steward', name:'Tournament Steward', title:'Grand Circuit Arbiter', x:1330, y:1210, color:'#caa96b', art:'♜', theme:'rare', steward:true,
      passive:{name:'Cup Keeper', type:'energy', value:1, desc:'Gains +1 energy every turn.'}, rewardMoney:110, rewardCard:24,
      unique:'“The circuit remembers every champion. It also remembers every duelist who earned the crowd.”'},
    {id:'bram', name:'Bram Tidewater', title:'Harbor Fisherman • Duelist', x:580, y:860, color:'#7fb2c4', art:'⚓', theme:'wind',
      passive:{name:'Salt Squall', type:'atk', value:100, desc:'All monsters gain +100 ATK.'}, rewardMoney:85, rewardCard:36,
      unique:'“The sea teaches timing. You wait for the swell, then you cast.”'},
    {id:'sienna', name:'Sienna Vale', title:'Lantern Cartographer • Duelist', x:700, y:560, color:'#e8b07e', art:'✧', theme:'magic',
      passive:{name:'Lantern Light', type:'lp', value:350, desc:'Starts with +350 LP.'}, rewardMoney:90, rewardCard:35,
      unique:'“Every path I draw has a place to stop and duel along the way.”'},
    {id:'kestrel', name:'Kestrel', title:'Circuit Challenger • Duelist', x:1220, y:690, color:'#b99ad6', art:'♞', theme:'warrior',
      passive:{name:'Crowd Favor', type:'energy', value:1, desc:'Gains +1 energy every turn.'}, rewardMoney:100, rewardCard:29,
      unique:'“I don’t need a trophy to play. I just need someone who won’t fold early.”'},
    {id:'maren', name:'Maren of the Pines', title:'Shrine Keeper • Duelist', x:1150, y:520, color:'#9dc4a8', art:'☽', theme:'grave',
      passive:{name:'Pine Vigil', type:'shield', value:1, desc:'Starts each duel with a damage shield.'}, rewardMoney:95, rewardCard:40,
      unique:'“The shrine is quiet because nobody rushes the watch. Duel the same way.”'},
    {id:'orlo', name:'Orlo Finch', title:'Ruin Archivist • Duelist', x:1500, y:960, color:'#b0a0c8', art:'▤', theme:'dragon',
      passive:{name:'Old Ink', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:105, rewardCard:39,
      unique:'“I catalog every duel I lose. Yours will need a whole new shelf.”'},
    {id:'vesper', name:'Vesper Gale', title:'Sky Duelist', x:1680, y:660, color:'#89b8d0', art:'❖', theme:'wind',
      passive:{name:'Gale Force', type:'atk', value:150, desc:'All monsters gain +150 ATK.'}, rewardMoney:110, rewardCard:33,
      unique:'“Wind doesn’t pick favorites. It just rewards whoever reads it first.”'},
    {id:'rebecca', name:'Rebecca Hawkins', title:'Harbor City Analyst • Adult', x:1450, y:900, color:'#a9c7d4', art:'▣', theme:'magic', adult:true,
      passive:{name:'Circuit Calculus', type:'energy', value:1, desc:'Gains +1 energy every turn.'}, rewardMoney:150, rewardCard:36,
      unique:'“I keep the numbers that keep people honest. A duel is a system, but the duelist is not.”'},
    {id:'vivian', name:'Vivian Wong', title:'Grand Circuit Strategist • Adult', x:1260, y:760, color:'#d99aa8', art:'❖', theme:'wind', adult:true,
      passive:{name:'Dragon Circuit', type:'atk', value:150, desc:'All monsters gain +150 ATK.'}, rewardMoney:170, rewardCard:33,
      unique:'“I plan three turns ahead. What I cannot plan is why someone chooses to be cruel when mercy costs nothing.”'},
    {id:'darkMagicianGirl', name:'Dark Magician Girl', title:'Manifested Spellcaster Spirit • Adult', x:960, y:470, color:'#7fc5c0', art:'✩', theme:'magic', spirit:true, adult:true,
      passive:{name:'Magician’s Spark', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:190, rewardCard:27,
      unique:'“I was born from a card, but my choices are my own. That is the real magic.”'},
    {id:'kaiba', name:'Seto Kaiba', title:'KaibaCorp CEO • World Champion', x:740, y:330, color:'#5ea9e8', art:'♛', theme:'dragon',
      passive:{name:'Blue-Eyes Ascendant', type:'atk', value:300, desc:'All monsters gain +300 ATK.'}, rewardMoney:260, rewardCard:41,
      unique:'“I don’t play practice matches. I play to prove a deck deserves to stand on this tower.”'},
    {id:'mokuba', name:'Mokuba Kaiba', title:'KaibaCorp Director • Duelist', x:820, y:380, color:'#90d4f2', art:'♟', theme:'dragon',
      passive:{name:'Big Brother’s Shadow', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}, rewardMoney:130, rewardCard:40,
      unique:'“Seto says the helipad only accepts duelists with a real plan. I think you might have one!”'}
  ];
  // Adult heroine affinity stories are separate from tournament rewards and use
  // the existing v4 save via deep-merged optional state.
  const HEROINE_PROFILES = [
    {id:'mira',name:'Mira',arc:'Crescent Harbor',struggle:'finishing a chart of safe routes for families displaced by the Rare Hunters',quest:'Help Mira compare her harbor chart with the survivors’ own memories. Let them choose which routes are shared.',scene:['Mira admits she is afraid a map can become another person’s set of orders.','She shares the story of the first route she drew alone and asks Ultima to listen before offering a fix.','Together, you mark safe paths in pencil, leaving every family free to redraw their own future.']},
    {id:'ivy',name:'Ivy',arc:'Island Tournament',struggle:'keeping her shop open while Rare Hunters pressure duelists to sell treasured cards',quest:'Help Ivy catalogue cards surrendered under pressure and return each one to its owner without charging a fee.',scene:['Ivy confesses that keeping the shop cheerful is easier than admitting how worried she is.','She shows Ultima a stack of unpaid repair bills and asks for honest advice, not a rescue.','You make a fair plan together; Ivy keeps control of her shop and invites Ultima to stay close.']},
    {id:'mai',name:'Mai Valentine',arc:'Island Tournament',struggle:'deciding whether independence means refusing every offer of help',quest:'Stand with Mai as she challenges a Rare Hunter who has been cornering new duelists; let her set the terms and take the lead.',scene:['Mai admits that being underestimated hurts more than she lets on.','She speaks plainly about the line between choosing independence and being left alone.','Mai asks Ultima to stand beside her—not in front of her—when the next challenge comes.']},
    {id:'tea',name:'Tea Gardner',arc:'Island Tournament',struggle:'supporting Yugi and the team while hiding how frightened she is for them',quest:'Help Tea organize a safe harbor watch so friends can support the team without entering Shadow Games.',scene:['Tea lets the brave smile slip and admits she is scared for Yugi and Joey.','She asks Ultima to share the worry instead of telling her everything will be fine.','You agree to check in with each other before the next duel, with no one carrying the fear alone.']},
    {id:'serenity',name:'Serenity Wheeler',arc:'Harbor City Finals',struggle:'building confidence and belonging after a long recovery, on her own terms',quest:'Help Serenity prepare a beginner-friendly practice table where she chooses the pace and the rules.',scene:['Serenity tells Ultima that people keep praising her bravery when she would rather be treated normally.','She asks to be heard without being protected from every difficult moment.','You promise support when invited; Serenity chooses the next step and asks Ultima to share it with her.']},
    {id:'ishizu',name:'Ishizu Ishtar',arc:'Harbor City Finals',struggle:'carrying visions of danger while respecting everyone’s right to choose',quest:'Help Ishizu compare a troubling vision with evidence from the harbor before anyone acts on it.',scene:['Ishizu admits that being believed can feel almost as frightening as being doubted.','She explains why a possible future must never become an order.','You agree to face evidence and uncertainty together while leaving every choice with the people affected.']},
    {id:'whimsy',name:'Whimsy',arc:'Crescent Harbor',struggle:'being seen as a person rather than a performance or a card spirit',quest:'Help Whimsy host a no-stage evening where guests can meet her without expecting a trick.',scene:['Whimsy admits she sometimes performs because silence makes her fear she will disappear.','She asks Ultima to stay through an awkward quiet without trying to fix it.','Whimsy chooses to be seen as herself and invites Ultima into a future built on mutual trust.']},
    {id:'necrova',name:'Necrova',arc:'Crescent Harbor',struggle:'finding a place among the living without being defined by the valley',quest:'Help Necrova create a remembrance garden that welcomes living visitors and honors the dead by consent.',scene:['Necrova confesses that the living often speak to her as if she belongs only to the past.','She shares what she wants beyond her duty and asks Ultima to take that desire seriously.','You make room for her own future; any further bond remains her choice, freely renewed.']},
    {id:'sienna',name:'Sienna Vale',arc:'Harbor City Finals',struggle:'recovering the route erased from the Drowned Archive without speaking for its people',quest:'Walk Sienna’s unfinished route and ask each resident what they want restored to the map.',scene:['Sienna admits she has been afraid to draw a route that might lead people into danger.','She asks Ultima to help her listen to the people who know the land best.','Together you finish a map that records choices and warnings, not commands.']},
    {id:'maren',name:'Maren of the Pines',arc:'Harbor City Finals',struggle:'keeping the shrine watch while making space for a life beyond duty',quest:'Take one watch shift with Maren and help her invite the harbor circle to share responsibility.',scene:['Maren admits that duty has become an easy way to avoid asking for company.','She tells Ultima what she wants when no one is depending on her.','Maren chooses to share the watch and asks Ultima to share an ordinary morning with her.']},
    {id:'vesper',name:'Vesper Gale',arc:'Harbor City Finals',struggle:'trusting a team after years of measuring herself only by wins',quest:'Help Vesper coach a novice team through a practice match where learning matters more than the result.',scene:['Vesper admits losing feels like proof that she should have done everything alone.','She shares the pressure she puts on herself and asks for an honest answer.','You agree to celebrate the team’s effort, and Vesper chooses to let Ultima see her without the champion’s mask.']},
    {id:'rebecca',name:'Rebecca Hawkins',arc:'Virtual World Siege',struggle:'carrying the blame for a simulation that trapped people against their will',quest:'Help Rebecca audit the Big Five’s hidden ledger and return every captured duelist’s record to its owner.',scene:['Rebecca admits she calculated odds for the siege and still feels responsible for the people inside.','She asks Ultima to judge her by what she does next, not by the code she once wrote.','You review the ledger together; Rebecca chooses transparency over her own safety and asks Ultima to stand beside her.']},
    {id:'vivian',name:'Vivian Wong',arc:'Grand Championship',struggle:'protecting her sister’s legacy while facing rivals who would sabotage the exhibition',quest:'Help Vivian trace the sabotage plot to its source without letting the championship become a weapon.',scene:['Vivian admits she has been treating every duel as a war she cannot afford to lose.','She speaks about the family name she carries and the fear of letting it be used for harm.','Together you expose the saboteurs; Vivian chooses to let the tournament belong to its duelists again.']},
    {id:'darkMagicianGirl',name:'Dark Magician Girl',arc:'Waking the Dragons',struggle:'learning that being manifested from a card does not make her less real or less free',quest:'Help the manifested spirit rescue lost souls from the cursed Dark Seal and choose her own name and future.',scene:['She admits she once wondered whether anyone could love a spirit who began as ink and spellwork.','She asks Ultima to see her as a person with her own will, not an extension of Yugi’s deck.','Her magic brightens as she chooses her own path beside Ultima, freely and in her own voice.']}
  ];
  const heroineById = id => HEROINE_PROFILES.find(h => h.id === id);
  const freshHeroineBond = () => ({affinity:0,questDone:false,scenes:[],choices:{}});
  const npcById = id => npcs.find(n => n.id === id);

  // Per-character voice: greetings, permanent-choice replies, and duel lines.
  const NPC_DIALOGUE = {
    ivy: {
      hello: '“Welcome in. Cards on the left, promises on the right, and don’t touch the till unless you’re paying.”',
      duel: '“If you beat me, I’ll pretend the shop discount was your idea.”',
      good: 'Ivy shakes her head with a fond smile. “You’re going to make me go soft. Take the charm—and don’t argue.”',
      neutral: 'Ivy slides 65 coins across the counter. “Fair trade, fair books. I can live with that.”',
      bad: 'Ivy watches the coins disappear into Ultima’s palm. “You drive a hard bargain. I’ll remember the sound of it.”',
      win: 'Ivy taps the counter twice. “Fine. You’re as good as the gossip says. Buy something.”',
      lose: 'Ivy smirks. “Come back when your deck’s had a meal.”'
    },
    rowan: {
      hello: '“Gravekeeper trial rules: patience, position, and no blinking when the tomb opens.”',
      duel: '“Let’s see whether your Necrovalley holds longer than mine.”',
      good: '“You’d really do that?” Rowan straightens and offers a hand. “Then I’ll guard your flank in the next trial.”',
      neutral: '“A clean exchange,” Rowan says, counting the coins. “No hard feelings.”',
      bad: 'Rowan’s jaw sets. “I’ll pay. But don’t call it a favor.”',
      win: 'Rowan bows. “Your valley is deeper than mine. I’ll study that match.”',
      lose: 'Rowan allows a thin smile. “Tomb discipline. Remember it.”'
    },
    jax: {
      hello: '“Toon World’s a stage, and I’m the one who decides when the curtain drops.”',
      duel: '“Hope you like slapstick. My Toons play rough.”',
      good: '“Free help? From you?” Jax laughs. “Okay, now I have to see what the catch is. Take the charm.”',
      neutral: '“Coin for company,” Jax says. “Fair. I’ll write a song about it anyway.”',
      bad: 'Jax twirls a card between his fingers. “Sharp. I’ll remember the edge, even if I laugh later.”',
      win: 'Jax sweeps an imaginary hat off his head. “Bravo. You earned that bow.”',
      lose: 'Jax grins. “Stick around. The show’s better from the audience.”'
    },
    sol: {
      hello: '“The pines keep their own counsel. I just keep the lanterns dry.”',
      duel: '“Old watch against young road. Let’s see who blinks first.”',
      good: 'Sol pauses, then nods once. “That’s the kind of help that keeps a watch going. Here.”',
      neutral: '“A fair arrangement,” Sol says, sliding the coins over. “Debts are lighter when they’re named.”',
      bad: 'Sol’s eyes narrow. “You take, and you call it a favor. The pines will remember your footsteps.”',
      win: 'Sol sets his lantern down. “Good. The road’s safer when the watch breeds new watchmen.”',
      lose: 'Sol offers a hand up. “The night doesn’t end at one fall. Catch your breath.”'
    },
    mai: {
      hello: '“Let me guess. You’re here to see whether I’m as good as the harbor says. I am.”',
      duel: '“Harpies don’t wait for permission. Keep up.”',
      good: 'Mai raises an eyebrow. “No price. Huh. I’ll stop assuming everyone’s selling something—for today.”',
      neutral: 'Mai flicks a coin and catches it. “Clear terms. I like clear terms.”',
      bad: 'Mai’s smile sharpens. “You’re quick to name a price when it’s someone else’s need.”',
      win: 'Mai rests a hand on her hip. “Not bad. You made me work for that.”',
      lose: 'Mai flips her hair. “Wind wins today. Tomorrow I might be bored enough to let you try again.”'
    },
    tea: {
      hello: '“I’m not just here to cheer. I play too, and I’ve got a mean habit of surviving bad hands.”',
      duel: '“Don’t go easy just because we’re friends. I’ll notice.”',
      good: 'Téa beams. “That’s the Ultima I know. Take this—and I mean it.”',
      neutral: 'Téa tucks the payment away. “Fair trade between friends is still fair. I respect that.”',
      bad: 'Téa’s smile fades. “I’ll pay. I just wish you hadn’t made it a transaction.”',
      win: 'Téa laughs. “Okay, that was a great duel. Rematch when I’ve rebuilt my deck?”',
      lose: 'Téa offers a handshake. “You made me think on every turn. I’ll get you next time.”'
    },
    joey: {
      hello: '“Brooklyn’s finest, right here. You want a duel or a story? Either way, I win.”',
      duel: '“Alright, Ultima. Show me what the harbor’s been talking about!”',
      good: 'Joey claps Ultima on the shoulder. “See? That’s what friends do. Here—don’t say I never gave you anything.”',
      neutral: 'Joey counts out the coins. “Fair’s fair. Just don’t make me do math again.”',
      bad: 'Joey’s grin turns flat. “Wow. Okay. I’ll pay. But we’re not square after this.”',
      win: 'Joey pumps a fist. “That was awesome! You’ve got guts, Ultima.”',
      lose: 'Joey grins. “Ha! Told ya. Buy me a drink and we’ll call it even.”'
    },
    tristan: {
      hello: '“I’m not the loudest duelist on the island. I’m just the one who’s still standing at the end.”',
      duel: '“Steady wins. You’ll see.”',
      good: 'Tristan nods slowly. “You didn’t have to do that. That’s exactly why I’m giving you this.”',
      neutral: 'Tristan takes the coins without complaint. “Clean, simple, done. I can work with that.”',
      bad: 'Tristan’s expression hardens. “I’ll pay. But I’ll be watching how you handle the next person who needs help.”',
      win: 'Tristan dips his head. “You earned that. Good match.”',
      lose: 'Tristan grins faintly. “Told you. Steady wins.”'
    },
    yugi: {
      hello: '“Hey, Ultima. Grandpa was asking about you. And the Puzzle has been humming all morning.”',
      duel: '“Let’s give them a duel worth remembering.”',
      win: '“That was incredible. I could feel every card you played.”',
      lose: '“Another duel, then. I’m not going anywhere.”'
    },
    pegasus: {
      hello: '“Do come in. I’ve set out two cups, one deck, and a great many regrets.”',
      duel: '“Shall we play the game we love? I promise to be entertaining.”',
      win: '“Ah. A duelist after my own heart. You have earned your answers.”',
      lose: '“Not yet, I’m afraid. But the door isn’t closed.”'
    },
    hunter: {
      hello: '“You’re either brave or you haven’t read the rules. I respect both.”',
      duel: '“Your deck against mine. Let the shadow keep what it wins.”',
      win: '“Impossible. You cheated the shadow.”',
      lose: '“The shadow remembers, Ultima. Your decks are mine until you earn them back.”'
    },
    special: {
      hello: '“Arcana, at your service. The best prizes always have sharp edges.”',
      duel: '“Let’s raise the stakes until the room stops spinning.”',
      win: '“A rare defeat. How delightfully uncomfortable.”',
      lose: '“The house takes its due. Don’t worry—I’ll keep it warm.”'
    },
    steward: {
      hello: '“The Starfall Circuit is open. Star Chips to enter, nerves to finish.”',
      duel: '“As Steward, I must remind you I’m not required to go easy.”',
      win: '“A fine exhibition. The crowd will remember it.”',
      lose: '“The circuit rewards preparation. Return when yours is complete.”'
    },
    bram: {
      hello: '“The tide’s turning, Ultima. Want a duel before the nets come in?”',
      duel: '“Read the swell like I read the water. First card sets the current.”',
      good: 'Bram folds a small Starlight Charm into Ultima’s palm. “No charge for a friend who helps an old fisherman mend his nets. Take it—and stay dry out there.”',
      neutral: 'Bram counts out 65 coins on the dock rail. “Fair split for a fair afternoon. I can respect that.”',
      bad: 'Bram pockets the coins and eyes the forbidden card. “Sharp as a hook. I’ll remember who charged a struggling harbor for a hand.”',
      win: 'Bram grins and taps his deck. “Well cast. You read the current better than I did.”',
      lose: 'Bram laughs, wind in his coat. “The sea always gets one more cast. Come back when the tide’s right.”'
    },
    sienna: {
      hello: '“I’m mapping the lamp roads. Hold still a moment—or better yet, give me a duel.”',
      duel: '“Let’s see if your deck can keep up with a chart drawn in candlelight.”',
      good: 'Sienna presses a Starlight Charm into Ultima’s hand. “A map is only useful if somebody’s willing to share the road. Thanks for walking mine.”',
      neutral: 'Sienna marks a coin on her chart and slides 65 across. “Clear terms make clean maps. I like that.”',
      bad: 'Sienna closes her notebook slowly. “I’ll pay. But I’m marking this stretch of road with a warning.”',
      win: 'Sienna adds a gold star to her chart. “You beat the route and the duelist. I’ll draw you in.”',
      lose: 'Sienna smiles with a pencil tapped to her lips. “Wrong turn at the third corner. I’ll redraw it for you.”'
    },
    kestrel: {
      hello: '“I challenge everyone on the circuit road. Don’t take it personally—take it as a warm-up.”',
      duel: '“Crowd’s watching. Let’s give them something to shout about!”',
      good: 'Kestrel blinks, then laughs and hands over a Starlight Charm. “Free help? Nobody told me the harbor had duelists like you. Take it.”',
      neutral: 'Kestrel flips 65 coins and catches them. “Clean terms. Now that’s a match worth putting on the card.”',
      bad: 'Kestrel’s grin tightens. “You’ve got nerve, I’ll give you that. Here’s your payment—and I’ll be ready for a rematch.”',
      win: 'Kestrel offers a fist bump. “Okay, that was good. You’ve got crowd-pleasing instincts.”',
      lose: 'Kestrel shrugs with a grin. “First round jitters. I’ll be louder next time.”'
    },
    maren: {
      hello: '“The pines keep the shrine quiet. A duel is the only noise I welcome.”',
      duel: '“Steady hands, steady wicks. Show me you can keep a watch.”',
      good: 'Maren lights a small charm-lantern and gives it to Ultima. “Kindness is its own watch. Keep it burning on the road.”',
      neutral: 'Maren sets 65 coins on the stone rail. “A fair exchange leaves both hands clean. That is enough.”',
      bad: 'Maren’s gaze cools like dusk under the trees. “I will pay what I owe. The shrine will remember the rest.”',
      win: 'Maren inclines her head. “The watch passes cleanly today. Well fought.”',
      lose: 'Maren touches the shrine lantern. “Every watch has a dark hour. Try again when the light returns.”'
    },
    orlo: {
      hello: '“I keep the ruin ledgers. You’re the one everyone’s writing about, aren’t you?”',
      duel: '“Let’s see whether your deck deserves a fresh page in my archive.”',
      good: 'Orlo closes his ledger with a fond snap and slides a Starlight Charm across. “A kindness worth recording. Not every entry is a warning, it turns out.”',
      neutral: 'Orlo writes a neat line and pushes 65 coins over. “Transaction logged. No footnotes required.”',
      bad: 'Orlo’s pen scratches harder than necessary. “Payment recorded. So is the price you charged.”',
      win: 'Orlo turns to a fresh page. “A remarkable match. I’ll need two inksticks for this one.”',
      lose: 'Orlo adjusts his spectacles. “A useful defeat. I’ll file it under ‘promising’.”'
    },
    vesper: {
      hello: '“Wind’s high over the east ridge. Perfect weather for a duel, if you can hold your ground.”',
      duel: '“Catch the gust if you can. My cards don’t wait for anyone.”',
      good: 'Vesper tucks a Starlight Charm into Ultima’s sleeve with a grin. “A friend who gives without an angle? Now that’s a rare wind.”',
      neutral: 'Vesper lets 65 coins spin across her knuckles. “Fair weather, fair trade. No complaints from me.”',
      bad: 'Vesper’s smile turns sharp as a crosswind. “You drive a hard bargain. I’ll pay—but the wind carries stories.”',
      win: 'Vesper lets out a whoop. “You read the gusts! That was a hell of a duel.”',
      lose: 'Vesper tilts her head into the breeze. “The wind shifts. So can you—come back for another round.”'
    },
    rebecca: {
      hello: '“I keep the ledgers that keep people honest. Tell me you’re not here to make my column go crooked.”',
      duel: '“Every card is a variable. Let’s see how you handle an unexpected one.”',
      good: 'Rebecca closes her ledger, visibly relieved. “You helped without writing a fee in the margin. I’ll remember that—and I’ll keep a Starlight Charm for you.”',
      neutral: 'Rebecca ticks a clean line. “Clear terms, no hidden clauses. I can work with that.”',
      bad: 'Rebecca’s pen stops. “You found a loophole in someone else’s need. I’m paying you, but I’m also writing this down.”',
      win: 'Rebecca adjusts her glasses, smiling. “Your odds were terrible and you still won. I hate that. I admire it more.”',
      lose: 'Rebecca gives a small nod. “Good match. The model has to account for you now.”'
    },
    vivian: {
      hello: '“I plan three turns ahead and remember every slight. Don’t make me add you to the wrong column, Ultima.”',
      duel: '“Show me whether your reputation is backed by actual play.”',
      good: 'Vivian’s guard drops for a moment. “No price. No angle. You’re either very brave or very foolish—and I find it disarming.”',
      neutral: 'Vivian counts out 65 coins precisely. “Fair exchange. I respect a duelist who names their terms.”',
      bad: 'Vivian’s eyes sharpen. “You leverage people when they’re cornered. I know the type. I’ll pay, and I’ll be watching what you do next.”',
      win: 'Vivian inclines her head. “A clean strategy. You earned the bracket.”',
      lose: 'Vivian gathers her cards without gloating. “Next time, read the whole board—not just the person across from you.”'
    },
    darkMagicianGirl: {
      hello: '“I know I began as a card, but I’m standing here because I choose to be. Want to duel, or just talk?”',
      duel: '“My magic is my own today. Let’s see what yours says!”',
      good: 'Dark Magician Girl’s glow turns warm. “You treated me like a person, not a prize. Thank you—here, take this charm from my own hand.”',
      neutral: 'Dark Magician Girl tilts her head. “Fair terms. I’m still deciding what to make of you, but they’re honest terms.”',
      bad: 'Her glow cools, bright and steady. “You can charge a price for almost anything, Ultima. Just don’t expect me to call a bargain kindness.”',
      win: 'Dark Magician Girl laughs. “You beat my spellwork! That was fun—and a little terrifying.”',
      lose: 'She offers a hand up. “Don’t be hard on yourself. Even legendary duelists lose a turn now and then.”'
    }
  };

  // Lines change as the story advances so the harbor feels like it is reacting.
  const NPC_BANTER = {
    ivy: {
      start: '“First rule of the shop: duel coins only. Star Chips are for the tournament bracket, not my till.”',
      mid: '“Word is you spoke the Harbor Oath. I’ve had three people ask if I’m hiring bodyguards. I told them to buy cards instead.”',
      lamps: '“The lighthouse has been burning all night. Folks say it’s the tide. I say a light like that has a person behind it.”',
      covenant: '“You renewed the covenant and all you brought back was a card? Put it behind glass and tell the story right.”'
    },
    rowan: {
      start: '“The Gravekeeper tomb doesn’t open for tourists. Show me your valley first.”',
      mid: '“A Harbor Oath is only a promise. A trial is a promise with proof.”',
      lamps: '“Necrovalley’s keeper has been quiet since the beacon lit. That’s not peace. That’s listening.”',
      covenant: '“You’ve walked the Archive and come back with your deck. I’d ask for details, but some doors should stay secret.”'
    },
    jax: {
      start: '“Toon World runs on timing. Miss a beat and the whole crowd turns on you.”',
      mid: '“Harbor Oath, huh? Sounds like a long-running show. Try not to drop the curtain early.”',
      lamps: '“The Star Shrine lamp lit up gold the other night. Even my Toons went quiet.”',
      covenant: '“Tell me the Archive had a stage. No stage? Tragic. I would have booked it.”'
    },
    sol: {
      start: '“The shrine lamp’s been dark since before I took the watch. Keep your path steady and the hill will meet you.”',
      mid: '“The lamps listen, Ultima. When you speak to one, speak like it can answer.”',
      lamps: '“Three lamps burning. Three old promises keeping their word. That’s rarer than treasure.”',
      covenant: '“The first promise held. I’ll keep the lanterns trimmed a while longer—someone has to teach the next watch.”'
    },
    mai: {
      start: '“Harpies don’t follow oaths. They follow whoever gives them the best fight.”',
      mid: '“That Harbor Oath was sweet. Sweet doesn’t win a tournament, but it fills the seats.”',
      lamps: '“I saw the beacon catch from the terrace. Made me want to duel somebody. You’ll do.”',
      covenant: '“The harbor looks different when it’s not hiding. So do a few of the people in it.”'
    },
    tea: {
      start: '“Yugi’s been carrying a lot on his own. If you’re stepping beside him, step all the way.”',
      mid: '“The Harbor Oath was good, Ultima. Now I want to see you keep it when it’s boring and expensive.”',
      lamps: '“Every lamp you light makes the harbor feel a little less dark. I’m glad you’re the one doing it.”',
      covenant: '“You chose a future for the Archive and came back to tell us. That’s what friends do.”'
    },
    joey: {
      start: '“I don’t trust anyone who talks about ‘the rules’ without looking me in the eye. You’re okay so far.”',
      mid: '“That oath was solid. Just don’t let it turn into one of those speeches nobody remembers the morning after.”',
      lamps: '“Three lamps, one harbor. I’d call that a winning streak.”',
      covenant: '“You know what the best part of saving the island is? Breakfast after.”'
    },
    tristan: {
      start: '“The docks have been quiet. Quiet like a held breath. Keep your eyes up.”',
      mid: '“You made a promise in front of everybody. I’ll take that at face value until somebody shows me otherwise.”',
      lamps: '“The night watch has been easier since the lamps came back on. I owe you a coffee.”',
      covenant: '“You did the hard part. The ordinary mornings are the reward. Don’t waste them.”'
    },
    yugi: {
      start: '“Grandpa always said the first duel of a friendship is the hardest. He was right.”',
      mid: '“The Puzzle feels warmer since the Harbor Oath. I think it likes having a table full of friends.”',
      lamps: '“Every time a lamp lights, the Puzzle hums a note. I’m starting to learn the song.”',
      covenant: '“We changed the island. Now we get to find out what ordinary life feels like on top of it.”',
      epilogue: '“Same time tomorrow? I’m serious. Bring a deck.”'
    },
    pegasus: {
      start: '“The estate is very quiet without guests. You’ll have to forgive my enthusiasm when the gate finally opens.”',
      mid: '“I hear you have been making promises beside the harbor. Do bring one when you visit.”',
      lamps: '“The roses have been blooming since the lamps came on. I choose to believe the flowers know.”',
      covenant: '“You held a future in your hands and chose to share it. I find I sleep better knowing that.”'
    },
    hunter: {
      start: '“Stakes are simple out here: your deck against mine. Refusing is also an answer.”',
      mid: '“You keep collecting relics and friends. Rare Hunting used to be easier before people started trusting each other.”',
      lamps: '“The lights are bad for shadow games. The shadows keep their edges.”',
      covenant: '“The shadow is quieter now. I don’t like it.”'
    },
    special: {
      start: '“I do hope you’ll accept my game. The best treasures are won with something at stake.”',
      mid: '“You’ve been busy. I can smell the relics from here. Do save one for me.”',
      lamps: '“Three lamps burning and a regent waiting. How theatrical.”',
      covenant: '“You changed the rules of the house. I’ll have to find a new game.”'
    },
    steward: {
      start: '“The Harbor Rookie Cup is open to anyone with Star Chips and nerve.”',
      mid: '“The crowd’s louder this week. Winning does that.”',
      lamps: '“Three lamps lit and a champion circuit running. The island hasn’t been this lively in years.”',
      covenant: '“Every champion gets a plaque. Yours will need a longer wall.”'
    },
    bram: {
      start: '“I’ve been mending nets since dawn. A duel’s easier on the hands than saltwater.”',
      mid: '“Heard you spoke the Harbor Oath. The fishing boats are talking about it like it’s weather.”',
      lamps: '“The beacon came back on and the catch improved. Superstition? Maybe. I’m not complaining.”',
      covenant: '“Whatever you signed down below, the tide still turns on time. Good to know some things hold.”'
    },
    sienna: {
      start: '“I chart lantern roads and shortcut trails. Duelists make the best landmarks.”',
      mid: '“Your name’s started appearing in the margins of my maps—usually near a duel table.”',
      lamps: '“Three lamps burning gives me three new lines to draw. I’ll put your name at the crossroads.”',
      covenant: '“The island’s changed hands in stories before. Yours is the first one I’ve wanted to keep drawing.”'
    },
    kestrel: {
      start: '“No bracket, no badge, no problem. I’ll duel anyone who shows up with a deck.”',
      mid: '“That Harbor Oath made the round roads crowded. More challengers for me—thanks, Ultima.”',
      lamps: '“Three lamps lit and the circuit’s buzzing. This is the best season I’ve ever had.”',
      covenant: '“You settled the Archive and came back to duel. That’s what I call a real champion.”'
    },
    maren: {
      start: '“The shrine lantern has burned low for years. At least the duel road stays bright.”',
      mid: '“They say you answer lamps like they’re people. Around here, that sounds like good sense.”',
      lamps: '“All three lights are steady now. The pines have stopped holding their breath.”',
      covenant: '“You kept a promise and left the watch freer than you found it. That is a rare thing.”'
    },
    orlo: {
      start: '“Ruin ledgers list every challenger who passed through. Yours is the page I keep rereading.”',
      mid: '“Rod, Ring, Archive—my notes are filling up faster than I can ink them.”',
      lamps: '“I recorded the three lamps relighting. For once I ran out of adjectives before I ran out of pages.”',
      covenant: '“The final page is written, and it isn’t a warning. My archive needed one of those.”'
    },
    vesper: {
      start: '“East ridge wind’s been restless all week. Brings out the bold duelists.”',
      mid: '“People say you make promises in public and keep them in private. That’s a strong hand.”',
      lamps: '“The lights are burning from harbor to shrine. Even the gusts smell warmer.”',
      covenant: '“You changed the weather over this island. I’m just glad I got to duel in it.”'
    }
  };

  // The third act's Book of Unkept Promises gives everyone a new reason to speak.
  const NPC_THIRD_ACT_BANTER = {
    ivy: '“A ledger washing up on the pier? I’ve sold stationery for thirty years and never once got a receipt for a promise. Bring it by the shop when you’re done.”',
    rowan: '“Hallow kept a watch longer than most tombs stay quiet. You did the kindest thing a duelist can do—you gave him permission to stop.”',
    jax: '“A book of unkept promises with spaces for witnesses? Honestly, Ultima, that’s the best stage prop I’ve ever seen. Let me ink the cover.”',
    sol: '“Two wicks on the shrine hill. I never thought I’d live to see Hallow sit down. Come up sometime; the tea’s still warm.”',
    mai: '“You read those names in public. Bold. And you let people decide what they mean afterward. Even bolder.”',
    tea: '“Marrowmere has a road on Sienna’s chart now. That’s more than a memorial—it’s somewhere a person can still walk.”',
    joey: '“I challenged a book once. Actually no, I challenged the guy holding it. Anyway, you did good, Ultima. Real good.”',
    tristan: '“Three witnesses, one page, no shortcuts. That sounds like the kind of watch I can stand behind.”',
    yugi: '“I keep thinking about what Grandpa would say about the Book. He’d probably ask if there’s room for another cup, and then he’d read every name aloud.”',
    pegasus: '“I once believed a promise could be owned if the contract were beautiful enough. You have taught me, repeatedly and rudely, that it cannot.”',
    hunter: '“Unkept promises. Hah. The shadow collects those too. Yours is the first book I’ve seen that didn’t try to charge interest.”',
    special: '“A ledger with blank lines for witnesses. How deliciously theatrical. I almost regret never writing my name in it.”',
    steward: '“The circuit has a new category: Witness of the Unwritten Page. No Star Chips required. Just nerve and a good memory.”',
    bram: '“No checking the horizon at dawn. I still wake early, mind you—old habit—but now I bring bread to the beacon instead of looking past it.”',
    sienna: '“Marrowmere is on the official harbor chart now, road and all. I even left a blank margin for the next name somebody needs to write.”',
    kestrel: '“You beat a book, a tide, some ink, and a century-old watchman. I’m putting all four on my challenge card.”',
    maren: '“Two wicks on the hill, and both of them trimmed by people who chose to be there. That is the first true watch I have kept.”',
    orlo: '“I added a whole new volume to the ruin ledgers: Names Returned. It is the only one with no warnings in the margins.”',
    vesper: '“The wind carried that ledger all the way to the pier, and I’m glad it did. Feels like the island finally exhaled.”'
  };

  const PARTNER_BANTER = {
    mira: {
      start: '“The harbor’s old maps don’t show the Dark Ruins half so clearly as a lantern at night. Walk with me sometime.”',
      early: '“You’re still here. Good. I was starting to think I’d charted you as a passing storm.”',
      mid: '“I keep thinking about the Harbor Oath when I draw the shoreline. A map is a promise too, you know.”',
      lamps: '“I saw the beacon light from the pier. I’ve never been so glad to be wrong about a forecast.”',
      covenant: '“You came back from the Archive with the same hands and a steadier voice. I like that.”',
      epilogue: '“Morning, Ultima. The tide’s low and the kettle’s on. Stay a while.”'
    },
    whimsy: {
      start: '“Toon World’s more fun when someone real is watching. Don’t tell the cards I said that.”',
      early: '“You keep showing up. Most people only visit the fun parts of me.”',
      mid: '“That Harbor Oath had rhythm. If I’d written it, I’d have added more confetti.”',
      lamps: '“The Star Shrine lamp sang when it lit. I drew a little star in the margin of the sky to celebrate.”',
      covenant: '“You chose a story that lets people surprise you. Even a Toon can’t ask for more than that.”',
      epilogue: '“Same ink, same sky, same you. I’m glad I stayed.”'
    },
    necrova: {
      start: '“The valley is quiet tonight. Quiet is not the same as empty.”',
      early: '“You walk softly for someone who carries so many voices.”',
      mid: '“The Harbor Oath reached even the old cemetery. The dead appreciate being remembered in daylight.”',
      lamps: '“The three lights are steady. I have not seen the valley this calm since before the Archive woke.”',
      covenant: '“You touched the first promise and did not flinch. I will remember that, even after the lamps burn low.”',
      epilogue: '“The morning is yours, Ultima. I am simply glad to stand in it with you.”'
    }
  };
  const PARTNER_THIRD_ACT_BANTER = {
    mira: '“I’ve charted every harbor road, but the one that matters most is the short walk from your table to mine. I’m glad we keep taking it.”',
    whimsy: '“I drew a little star beside every name in that book, and then a bigger one beside yours. Don’t tell the ink I got sentimental.”',
    necrova: '“The valley has grown quieter, not emptier. Names remembered are lanterns too, Ultima. You lit more than one kind tonight.”'
  };

  const PARTNER_DUEL_LINES = {
    mira: '“Let’s see if you can keep up with a cartographer’s eye.”',
    whimsy: '“I hope you like surprises. My Toons certainly do.”',
    necrova: '“Necrovalley remembers every challenger. Let us make this one worth remembering.”'
  };

  function dialogueStage() {
    if (state.story.bookOfNames) return 'thirdAct';
    if (state.story.epilogueDone) return 'epilogue';
    if (state.story.covenantDone) return 'covenant';
    if (state.story.starfallBegins || (state.story.lampsLit || 0) > 0) return 'lamps';
    if (state.story.harborOath || state.story.ringWhisper || state.story.keeperWarning || state.story.rodWhisper) return 'mid';
    if (state.story.yugi) return 'early';
    return 'start';
  }
  function npcBanter(id) {
    const lines = NPC_BANTER[id];
    if (!lines) return '';
    const stage = dialogueStage();
    if (stage === 'thirdAct' && NPC_THIRD_ACT_BANTER[id]) return NPC_THIRD_ACT_BANTER[id];
    if (lines[stage]) return lines[stage];
    if (stage === 'thirdAct') return lines.epilogue || lines.covenant || lines.lamps || lines.mid || lines.start || '';
    if (stage === 'epilogue') return lines.covenant || lines.lamps || lines.mid || lines.start || '';
    if (stage === 'covenant') return lines.lamps || lines.mid || lines.start || '';
    if (stage === 'lamps') return lines.mid || lines.start || '';
    if (stage === 'mid') return lines.mid || lines.start || '';
    return lines.start || '';
  }
  function partnerBanter(id) {
    const stage = dialogueStage();
    if (stage === 'thirdAct' && PARTNER_THIRD_ACT_BANTER[id]) return PARTNER_THIRD_ACT_BANTER[id];
    const lines = PARTNER_BANTER[id];
    if (!lines) return '';
    return lines[stage] || (stage === 'epilogue' ? lines.covenant : stage === 'covenant' ? lines.lamps : stage === 'lamps' ? lines.mid : stage === 'mid' ? lines.early : stage === 'early' ? lines.start : '') || lines.start || '';
  }

  const PARTNER_IDS = ['mira', 'whimsy', 'necrova'];
  const PARTNERS = [
    {id:'mira', name:'Mira', art:'✧', tone:'moonlit', ageLabel:'25', favorGift:'bloom',
      intro:'Mira leans on the harbor rail, the moon behind her. “Ultima, I’m glad you came back. We’ve still got plenty to discover.”',
      lines:{honest:'“I like how straightforward you are. It makes it easy to trust you.” Mira tucks a loose strand of hair behind her ear. “I’m trying to be just as honest back. It’s harder than it looks.”', shared:'“You always find a way to make a duel feel like an adventure.” She laughs. “Most people only see the cards. You see the story.”', flirt:'“Careful, Ultima. Keep looking at me like that and I might start hoping you mean it.” She does not look away.'},
      date:'Mira walks beside you, sharing stories between the passing waves.'},
    {id:'whimsy', name:'Whimsy', art:'☼', tone:'rose', ageLabel:'Adult spirit', favorGift:'quill',
      intro:'Whimsy flickers into view inside a swirl of bright ink. “You can see me. Good. I was starting to think I’d have to throw a card at your head.”',
      lines:{honest:'“You listen like I’m a person, not a trick. I won’t forget that.” She spins a little ink star between her fingers. “Most people never get past the paint.”', shared:'“Toon World is more fun when you’re the one playing.” She grins. “You play like someone who actually enjoys the joke.”', flirt:'“Oh, charming and sincere. Dangerous combination, Ultima.” Her ink brightens at the edges. “I might have to keep you.”'},
      date:'Whimsy drifts beside you, drawing little stars in the air as you walk.'},
    {id:'necrova', name:'Necrova', art:'☥', tone:'violet', ageLabel:'Adult spirit', favorGift:'lily',
      intro:'Necrova waits beneath the old stone arch, still as dusk. “Only you hear the valley breathe. I do not take that trust lightly.”',
      lines:{honest:'“There is honesty in your voice. The dead value that more than promises.” Necrova’s gaze softens by a degree. “Promises are rarer in the valley than most believe.”', shared:'“Necrovalley is quiet with you near. I find I do not mind sharing the silence.” She looks toward the graves. “It has been a long time since silence felt like company.”', flirt:'“You are bold to look at a keeper of graves that way. I am... not offended.” A dry warmth enters her voice. “Do not mistake that for indifference.”'},
      date:'Necrova walks close beside you, her cloak brushing the quiet path.'}
  ];
  const partnerInfo = id => PARTNERS.find(p => p.id === id);

  const PARTNER_DATE_DIALOGUE = {
    mira: {
      pier: [
        ['Mira', '“I used to chart this pier every morning before the fog lifted. I never had a reason to stay until now.”'],
        ['Ultima', '“Then tonight we’ll stay until the lanterns go out.”'],
        ['Mira', '“Careful. I might hold you to that.”']
      ],
      garden: [
        ['Mira', '“Look at the lanterns. Every one of them is somebody’s promise to come back.”'],
        ['Ultima', '“Which one is yours?”'],
        ['Mira', '“The one right behind us. I’m making it now.”']
      ],
      cafe: [
        ['Mira', '“Two teas, and something sweet. You pick. I want to see what you think I’d like.”'],
        ['Ultima', '“Cinnamon... and a second cup. In case we stay a while.”'],
        ['Mira', '“You read maps and people. Noted.”']
      ],
      terrace: [
        ['Mira', '“The tidepools keep little skies in them. It’s like having a dozen maps in the palm of your hand.”'],
        ['Ultima', '“Which one are we in?”'],
        ['Mira', '“Whichever one has you in it.”']
      ]
    },
    whimsy: {
      pier: [
        ['Whimsy', '“The moon’s doing that silver-ink thing on the water. If I were a better Toon, I’d paint it.”'],
        ['Ultima', '“It looks pretty good from here.”'],
        ['Whimsy', '“Flatterer. Do it again.”']
      ],
      garden: [
        ['Whimsy', '“Fireflies are just tiny lanterns that forgot to be cards. I love them.”'],
        ['Ultima', '“Do Toons have fireflies?”'],
        ['Whimsy', '“We have whatever we decide to keep. I’m keeping tonight.”']
      ],
      cafe: [
        ['Whimsy', '“I don’t actually eat, but I love ordering. It makes me feel real.”'],
        ['Ultima', '“Then order two of whatever looks fun.”'],
        ['Whimsy', '“You’re going to be a terrible influence. Good.”']
      ],
      terrace: [
        ['Whimsy', '“Look—the pools are showing my stars back to me.”'],
        ['Ultima', '“Maybe they wanted to see you too.”'],
        ['Whimsy', '“That’s the nicest thing anyone’s said to me in a tidepool.”']
      ]
    },
    necrova: {
      pier: [
        ['Necrova', '“The moon on the water is almost like a lamp left burning for the dead.”'],
        ['Ultima', '“Do they need a light to find their way?”'],
        ['Necrova', '“They need to know they are remembered. Tonight it is enough.”']
      ],
      garden: [
        ['Necrova', '“Flowers grow so stubbornly over old ground. I find that comforting.”'],
        ['Ultima', '“Life keeps choosing the same place to begin again.”'],
        ['Necrova', '“Yes. I am glad I am not the only one who sees it.”']
      ],
      cafe: [
        ['Necrova', '“I do not often drink tea among the living. It tastes like a morning I once knew.”'],
        ['Ultima', '“Then we’ll make a new one.”'],
        ['Necrova', '“You say that so easily. I am beginning to believe you.”']
      ],
      terrace: [
        ['Necrova', '“The tidepools are mirrors the sea cannot break. I used to come here to remember what I looked like.”'],
        ['Ultima', '“And now?”'],
        ['Necrova', '“Now I come to see who I am becoming.”']
      ]
    }
  };

  const PARTNER_SCENE_VOICE = {
    mira: [
      'Mira sets two cups on the rail and draws you gently into the lantern light. “I’ve been hoping for a quiet evening like this. Stay close?”',
      'Mira traces the rim of her cup, listening. “Tell me what you’re thinking. I want the real answer, not the polished one.”',
      'Mira laughs softly against your shoulder. “You make it easy to be myself. That’s rarer than any treasure I’ve charted.”',
      'Mira tucks her hand into yours. “Let’s keep this one. Not as a secret—just as ours.”'
    ],
    whimsy: [
      'Whimsy settles beside you in a drift of warm ink-light. “I can turn off the show for a while, if you want. Just be here?”',
      'Whimsy listens without a single joke, then smiles. “You know what’s strange? I don’t feel like I have to perform with you. Tell me what you’re thinking.”',
      'Whimsy laughs, bright and unguarded, and the ink-motes around her turn gold. “I like this version of us. Quiet, and real, and ours.”',
      'Whimsy curls close, her glow soft as a low lantern. “I’m glad I stayed. I’m glad you saw me. Let’s keep tonight.”'
    ],
    necrova: [
      'Necrova sets her grave-mist aside and sits beside you, still as evening. “I have not wanted quiet company in a long time. Stay near?”',
      'Necrova listens with the gravity she gives an oath. “You do not have to be certain with me. Tell me what is in your heart, and I will hold it gently.”',
      'Necrova’s cool hand finds yours, her voice low and warm. “You make the quiet feel like a place I could belong. I had forgotten that feeling.”',
      'Necrova rests her forehead gently against yours. “Whatever comes after tonight, this was chosen freely. I will treasure that.”'
    ]
  };

  const PARTNER_STORY = {
    mira: {
      proposal: 'Ultima opens the ring box. “Mira, I want a future where we choose each other openly—not because a card or relic says so, but because we both mean it. Will you marry me?”\n\nMira’s eyes shine in the harbor light. “Yes. I want that too—if we keep choosing it every day.”',
      accepted: 'Mira looks at the ring on her hand, then at Ultima, and laughs softly. “I meant every word. Every day, Ultima.”',
      vows: 'Ultima: “Mira, you taught me that a map is a promise. I promise to keep choosing you—through every low tide and every open road.”\n\nMira: “Ultima, I promise to chart the future beside you, not for you. Wherever we go, I’ll choose you again.”',
      weddingScene: 'Ultima and Mira exchange vows beside the harbor as the evening lights come on. Yugi cheers loudest. Mira laughs through her vows, squeezes Ultima’s hands, and the two of them step into married life as equals.',
      familyTalk: 'Mira sets down her compass. “I’ve been thinking about the Family Room. If we adopt, I want the child to set the pace. No pressure—just a home where they’re safe and free to be themselves.”',
      adoptNote: 'Ultima and Mira begin the careful adoption process with trusted adult guardians. Mira clears a shelf for books and a second chair by the window. “Whenever they’re ready,” she says. “We’ll be here.”',
      mentorNote: 'Ultima and Mira begin the adoption process and open the cottage to a young duelist for supervised, age-appropriate mentorship. Mira grins. “They can help me draw maps. You can teach them how to lose gracefully.”'
    },
    whimsy: {
      proposal: 'Ultima opens the ring box. “Whimsy, I want a future where we choose each other openly—not because a card or relic says so, but because we both mean it. Will you marry me?”\n\nWhimsy’s ink swirls bright and still. “Yes—not because a card says so. Because I want to build a life with you, with my own voice.”',
      accepted: 'Whimsy turns the ring in the light and grins. “Look at that. Real gold, real promise, real me. I’m saying yes again, for the record.”',
      vows: 'Ultima: “Whimsy, you are not a trick or a card. You are a person I choose. I promise to keep choosing you, in every form, on every stage.”\n\nWhimsy: “Ultima, I promise to keep being wholly myself beside you—and to keep surprising you.”',
      weddingScene: 'Ultima and Whimsy exchange vows beneath a swirl of warm ink-light. She laughs through her tears and remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.',
      incarnationTalk: 'Whimsy studies her translucent hands. “If I do this, I want it to be my choice. Not a reward. Not a card effect. Mine.”\n\nUltima: “Always. You tell me when.”',
      incarnationScene: 'The Bonded Incarnation Rite answers Whimsy’s choice. Light and ink gather into a warm, living form; she takes Ultima’s hands with a laugh of wonder. “Still me,” she says, testing her own voice. “Still me—and now I can hold your hand for real.” The Millennium Item witnesses her freedom rather than owning it.',
      familyTalk: 'Whimsy sits cross-legged on the Family Room rug, drawing tiny stars between her fingers. “I want to be the kind of grown-up who makes room for a kid to be strange and safe and loud. Adoption, mentorship—whatever we choose, we choose it together. And I promise not to turn bedtime into a toon gag. Mostly.”',
      adoptNote: 'Ultima and Whimsy begin the careful adoption process with trusted adult guardians, keeping the child’s dignity and pace at the center. Whimsy paints a small star on the Family Room ceiling. “For whoever needs a light,” she says.',
      mentorNote: 'Ultima and Whimsy begin the adoption process and welcome a young duelist into a supervised, age-appropriate mentorship. Whimsy’s eyes sparkle. “I’ll teach them card tricks. You teach them how to be kind when they lose.”'
    },
    necrova: {
      proposal: 'Ultima opens the ring box. “Necrova, I want a future where we choose each other openly—not because a card or relic says so, but because we both mean it. Will you marry me?”\n\nNecrova’s voice is steady as stone. “Yes, Ultima. I have stood at the edge of many endings. I choose this beginning.”',
      accepted: 'Necrova lifts her hand and watches the ring catch the lantern light. “I have heard many vows in the valley. Yours is the first I have wanted to answer.”',
      vows: 'Ultima: “Necrova, I do not fear the valley with you beside me. I promise to choose you, in life and in whatever comes after.”\n\nNecrova: “Ultima, I promise to walk beside you with my own will and my own name. I choose you.”',
      weddingScene: 'Ultima and Necrova speak their vows beneath the old stone arch, her voice steady and her choice her own. She remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.',
      incarnationTalk: 'Necrova looks toward the old stone arch, then back at Ultima. “A body is not a cage if it is chosen. I want hands to hold yours, a voice that carries across a room. I choose this.”\n\nUltima: “Then we do it together.”',
      incarnationScene: 'The Bonded Incarnation Rite answers Necrova’s choice. Grave-mist and gold light fold into a steady, living form; she takes Ultima’s hands and smiles in the same familiar voice. “Still myself,” she says softly. “Still choosing you.” The relic witnesses her freedom rather than owning it.',
      familyTalk: 'Necrova folds her hands in her lap. “Children should not be taught to fear the dark. If we adopt, I want them to know they are safe and free to ask questions. Whatever path we choose, we walk it with them—at their pace.”',
      adoptNote: 'Ultima and Necrova begin the careful adoption process with trusted adult guardians. Necrova sets a small night-light in the Family Room. “So they can find their way to us,” she says.',
      mentorNote: 'Ultima and Necrova begin the adoption process and welcome a young duelist into a supervised, age-appropriate mentorship. Necrova nods once. “I will teach them that quiet is not the same as empty.”'
    }
  };

  const RELICS = [
    {id:'puzzle', name:'Millennium Puzzle', glyph:'△', alter:'The Nameless Pharaoh', itemEcho:'A golden eye opens, and a young, ancient voice asks what Ultima intends to protect.', talking:'“A friend asked for your help, and you answered. That is how every true story begins.”', replies:{stand:'“I decide my own path. I’ll hear you, but I won’t be moved without reason.” The Pharaoh sounds pleased. “Good. Freedom is the first thing worth protecting.”', counsel:'“What do you see in the road ahead?” The Pharaoh answers, “A choice that costs something. Choose the person you can be afterward.”', doubt:'“I am not sure I’m strong enough for all of this.” The Pharaoh answers, “Strength is a habit. Start with the next kind thing.”'}, desc:'Alter ego of the Puzzle. It can speak to Ultima, never control him.'},
    {id:'eye', name:'Millennium Eye', glyph:'◉', alter:'The Watching Eye', itemEcho:'The Eye turns toward a promise not yet spoken.', talking:'“I can see the shape of a heart, Ultima. Yours is tired but stubborn. That is a useful combination.”', replies:{stand:'“You may see my heart, but you do not own it.” The Eye seems almost delighted. “Excellent. A book that reads itself is boring.”', counsel:'“What am I missing?” The Eye answers, “Sometimes the person in front of you needs to be heard before they need to be saved.”', doubt:'“I’m afraid of what I want.” The Eye answers, “Then say it plainly, to yourself first. Wanting is not a crime.”'}, desc:'Alter ego of the Eye. A witness and mirror; never a puppeteer.'},
    {id:'rod', name:'Millennium Rod', glyph:'♜', alter:'The Serpent’s Will', itemEcho:'A slow, coiled thought brushes against Ultima’s will and stops at the boundary.', talking:'“Most people flinch when I offer them an order. You did not. Either you are brave or very difficult.”', replies:{stand:'“You do not give me orders. If you want my ear, earn it with counsel.” The serpent laughs softly. “Very well. I will be interesting instead of obeyed.”', counsel:'“What would you do in my place?” The serpent answers, “Change the rule that put you in the corner. Do not merely suffer it.”', doubt:'“What if I become someone I don’t recognize?” The serpent answers, “Then ask someone who loves you to say your name back to you.”'}, desc:'Alter ego of the Rod. It tempts with certainty, but Ultima remains the author of his choices.'},
    {id:'ring', name:'Millennium Ring', glyph:'◎', alter:'The Thief’s Echo', itemEcho:'A faint laugh circles the room and settles at Ultima’s shoulder.', talking:'“Oh, I like you. You stole my ring from Arcana and did not even gloat. How refreshing.”', replies:{stand:'“You can whisper all you want. I’ll decide what is worth taking.” The Echo answers, “Now you’re speaking my language.”', counsel:'“What is worth taking, then?” The Echo answers, “A chance to return something that was never yours to keep. Try it.”', doubt:'“What if I take the wrong path?” The Echo answers, “Then turn around. Theft of a future is the only real crime.”'}, desc:'Alter ego of the Ring. Playful, sharp, and honor-bound to answer freedom with freedom.'},
    {id:'scale', name:'Millennium Scale', glyph:'⚖', alter:'The Justiciar', itemEcho:'The scales weigh something invisible, then steady.', talking:'“I weigh choices, not people. You carry both victory and doubt. Let us see which you feed.”', replies:{stand:'“I’ll accept the weight of my choices, but not your judgment of me.” The Justiciar answers, “That is precisely what a free person should say.”', counsel:'“How do I keep from becoming what I fight?” The Justiciar answers, “Weigh each action by whether it leaves someone safer after you are gone.”', doubt:'“I don’t know if I’ve done enough.” The Justiciar answers, “Enough is not a finish line. It is a direction.”'}, desc:'Alter ego of the Scale. It offers perspective and consequence, never a verdict.'},
    {id:'key', name:'Millennium Key', glyph:'✦', alter:'The Gatekeeper', itemEcho:'A key turns in a lock no one can see.', talking:'“Every heart has a door. I open them only when invited. Yours is already open a crack.”', replies:{stand:'“I’ll open my own doors. You can tell me what’s on the other side.” The Gatekeeper answers, “Agreed. Consent is the only key that fits.”', counsel:'“What door should I open next?” The Gatekeeper answers, “The one you have been afraid to knock on. Start small.”', doubt:'“What if I’m not welcome on the other side?” The Gatekeeper answers, “Then you will knock somewhere else. You are not a prisoner of one threshold.”'}, desc:'Alter ego of the Key. It protects the boundaries of the mind.'},
    {id:'tauk', name:'Millennium Tauk', glyph:'◈', alter:'The Silent Scribe', itemEcho:'Ink writes itself along the edge of Ultima’s vision, then fades.', talking:'“I keep no record of what you say. I only help you remember who you are becoming.”', replies:{stand:'“I don’t need my story written for me. Let me live it.” The Scribe answers, “That is exactly the story I hoped you would choose.”', counsel:'“What should I remember from all this?” The Scribe answers, “The people who made the journey worth finishing.”', doubt:'“What if I forget the good I tried to do?” The Scribe answers, “You won’t. You will keep choosing it. I’ll keep the margins clear.”'}, desc:'Alter ego of the Tauk. A quiet archivist of Ultima’s own choices.'}
  ];
  const relicById = id => RELICS.find(r => r.id === id);
  const RELIC_CLAIMANTS = {eye:'pegasus', rod:'hunter', ring:'special'};

  const GIFTS = {
    bloom:{name:'Harbor Bloom', glyph:'✿', price:55, desc:'A moon-white flower. Mira adores it.'},
    quill:{name:'Moonlit Quill', glyph:'✎', price:65, desc:'An ink-bright pen that hums near Whimsy.'},
    lily:{name:'Gravekeeper Lily', glyph:'✾', price:65, desc:'A silver lily from the old cemetery. Necrova treasures it.'},
    charm:{name:'Starlight Charm', glyph:'✦', price:85, desc:'A warm little charm. All three partners appreciate it.'}
  };
  const RING_PRICE = 260;

  const DATE_SPOTS = [
    {id:'pier', name:'Moonlit Pier', x:450, y:1160, glyph:'≈', desc:'The old pier reaches into silver water. Lanterns sway with the tide.'},
    {id:'garden', name:'Lantern Garden', x:760, y:1270, glyph:'✿', desc:'Fireflies drift through the garden beds beneath a canopy of warm lanterns.'},
    {id:'cafe', name:'Ember Café', x:300, y:900, glyph:'☕', desc:'A little tile-roofed café where the lamps burn low and the tea smells of cinnamon.'},
    {id:'terrace', name:'Tidepool Terrace', x:1450, y:1250, glyph:'◌', desc:'Shallow pools hold the sky like coins. The wind smells of salt and green leaves.'}
  ];

  const TOURNAMENTS = {
    rookie:{id:'rookie', name:'Harbor Rookie Cup', short:'ROOKIE CUP', entryChips:2, prizeChips:3, prizeMoney:240, item:'key', prizeCard:19,
      desc:'Five rounds from open qualifiers through the championship final. Star Chips are required to enter; prizes scale with each stage.',
      rounds:[
        {id:'rookie1', name:'Dockhand Duelist', theme:'warrior', passive:{name:'Dockside Grit', type:'lp', value:300, desc:'+300 LP.'}, rewardMoney:45, duelLine:'“I load cargo all day. Carrying this match should be easy.”'},
        {id:'rookie2', name:'Harbor Regular', theme:'wind', passive:{name:'Salt Breeze', type:'atk', value:100, desc:'+100 ATK.'}, rewardMoney:55, duelLine:'“Wind’s off the water today. Hope your deck likes rough weather.”'},
         {id:'rookie3', name:'Round of 16 • Harbor Scout', theme:'warrior', passive:{name:'Tidebreak', type:'energy', value:1, desc:'+1 energy each turn.'}, rewardMoney:90, duelLine:'“The open qualifier was warm-up. The real bracket starts here.”'},
         {id:'rookie4', name:'Semifinal • Cup Finalist Mira', theme:'toon', passive:{name:'Harbor Resolve', type:'lp', value:650, desc:'+650 LP.'}, rewardMoney:125, duelLine:'“I charted every turn of this bracket. Let’s see if you can surprise me.”'},
         {id:'rookie5', name:'Championship Final • Dockmaster Vale', theme:'crown', passive:{name:'Golden Tide', type:'atk', value:250, desc:'+250 ATK.'}, rewardMoney:180, duelLine:'“One final match. Let the harbor remember how we played it.”'}
      ]},
    shrine:{id:'shrine', name:'Shrine Invitational', short:'SHRINE INVITATIONAL', entryChips:3, prizeChips:4, prizeMoney:380, item:'scale', prizeCard:25,
      desc:'Five veteran rounds at the old shrine: Open Qualifiers, Round of 16, Quarterfinal, Semifinal, and Championship Final.',
      rounds:[
        {id:'shrine1', name:'Shrine Acolyte', theme:'magic', passive:{name:'Candlelight', type:'lp', value:400, desc:'+400 LP.'}, rewardMoney:60, duelLine:'“I lit a candle for your deck. Then I decided to beat it anyway.”'},
        {id:'shrine2', name:'Gravekeeper Warden', theme:'grave', passive:{name:'Warden’s Oath', type:'atk', value:150, desc:'+150 ATK.'}, rewardMoney:75, duelLine:'“The valley does not open for the impatient. Show me your patience.”'},
         {id:'shrine3', name:'Quarterfinal • Gravekeeper Warden', theme:'grave', passive:{name:'Warden’s Oath', type:'atk', value:220, desc:'+220 ATK.'}, rewardMoney:120, duelLine:'“The valley does not open for the impatient.”'},
         {id:'shrine4', name:'Semifinal • High Priestess Solenne', theme:'wind', passive:{name:'Sky Choir', type:'draw', value:1, desc:'Draw +1 at duel start.'}, rewardMoney:175, duelLine:'“The shrine has heard many champions. Let us hear what your story sounds like.”'},
         {id:'shrine5', name:'Championship Final • Keeper of the Seventh Bell', theme:'crown', passive:{name:'Sevenfold Ward', type:'shield', value:2, desc:'Starts with two damage shields.'}, rewardMoney:250, duelLine:'“Every round brought you closer. Now prove you can carry the title.”'}
      ]},
    champions:{id:'champions', name:'Champions Circuit', short:'CHAMPIONS CIRCUIT', entryChips:4, prizeChips:6, prizeMoney:650, item:'tauk', prizeCard:31,
      desc:'Five elite rounds. Entry costs Star Chips; each stage raises the stakes and the champion claims the Millennium Tauk and a Legendary card.',
      rounds:[
        {id:'champ1', name:'Circuit Contender', theme:'dragon', passive:{name:'Dragon’s Roar', type:'atk', value:150, desc:'+150 ATK.'}, rewardMoney:85, duelLine:'“Every champion starts as a contender. Today I stop being one.”'},
        {id:'champ2', name:'Rare Hunter Ace', theme:'rare', passive:{name:'Hunter’s Edge', type:'energy', value:1, desc:'+1 energy each turn.'}, rewardMoney:100, duelLine:'“The circuit pays well. The shadow pays better. Let’s see which one you choose.”'},
         {id:'champ3', name:'Quarterfinal • Rare Hunter Ace', theme:'rare', passive:{name:'Hunter’s Edge', type:'energy', value:1, desc:'+1 energy each turn.'}, rewardMoney:160, duelLine:'“The circuit pays well. The shadow pays better.”'},
         {id:'champ4', name:'Semifinal • Grand Champion Orion', theme:'magic', passive:{name:'Crown Aura', type:'lp', value:850, desc:'+850 LP and +100 ATK.'}, rewardMoney:230, duelLine:'“I have held this title three years. Show me why you can hold it better.”'},
         {id:'champ5', name:'Championship Final • Kaiba Corporation Ace', theme:'dragon', passive:{name:'Blue-Eyes Ascendant', type:'atk', value:350, desc:'+350 ATK.'}, rewardMoney:320, duelLine:'“The world stage has no room for a lucky streak.”'}
       ]},
    virtual:{id:'virtual',name:'Virtual World Siege',short:'VIRTUAL WORLD',entryChips:3,prizeChips:5,prizeMoney:720,item:'ring',prizeCard:24,unlock:()=>!!state.story.virtualBreakout,
      desc:'A five-round digital fortress gauntlet unlocked after the Siege. Yugi’s allies face the Big Five’s evolving simulation.',rounds:[
        {id:'virtual1',name:'Open Qualifier • Data Scout',theme:'magic',passive:{name:'Packet Surge',type:'energy',value:1,desc:'+1 energy each turn.'},rewardMoney:90},
        {id:'virtual2',name:'Round of 16 • Copy Duelist',theme:'rare',passive:{name:'Pattern Read',type:'draw',value:1,desc:'Draw +1 at duel start.'},rewardMoney:135},
        {id:'virtual3',name:'Quarterfinal • Firewall Vanguard',theme:'warrior',passive:{name:'Firewall Plate',type:'shield',value:1,desc:'One starting shield.'},rewardMoney:190},
        {id:'virtual4',name:'Semifinal • Big Five Executor',theme:'crown',passive:{name:'Boardroom Control',type:'lp',value:900,desc:'+900 LP.'},rewardMoney:260},
        {id:'virtual5',name:'Championship Final • Firewall Sovereign',theme:'dragon',passive:{name:'Adaptive Logic',type:'atk',value:300,desc:'+300 ATK.'},rewardMoney:360}
      ]},
    grand:{id:'grand',name:'Grand Championship',short:'GRAND CHAMPIONSHIP',entryChips:5,prizeChips:6,prizeMoney:950,item:'eye',prizeCard:25,unlock:()=>!!state.story.breakShadowBarrier,
      desc:'The post-Dragons international five-round championship at Crescent Harbor. Elite global decks, escalating prizes, and a trophy for the Harbor House.',rounds:[
        {id:'grand1',name:'Open Qualifier • International Rookie',theme:'warrior',passive:{name:'Opening Bell',type:'lp',value:400,desc:'+400 LP.'},rewardMoney:120},
        {id:'grand2',name:'Round of 16 • Circuit Champion',theme:'wind',passive:{name:'Gale Circuit',type:'energy',value:1,desc:'+1 energy each turn.'},rewardMoney:180},
        {id:'grand3',name:'Quarterfinal • Vivian Wong',theme:'magic',passive:{name:'Dragon Circuit',type:'atk',value:250,desc:'+250 ATK.'},rewardMoney:250},
        {id:'grand4',name:'Semifinal • Global Challenger',theme:'rare',passive:{name:'Pressure Read',type:'draw',value:1,desc:'Draw +1 at duel start.'},rewardMoney:330},
        {id:'grand5',name:'Championship Final • Global Champion Kael',theme:'crown',passive:{name:'World Stage',type:'lp',value:1200,desc:'+1200 LP and +200 ATK.'},rewardMoney:450}
      ]}
  };
  const HOUSE_DEF = {
    price:3500, name:'Harbor Cottage / Villa', x:1180, y:1020,
    upgrades:[
      {id:'relics', name:'Relic Gallery', price:260, glyph:'✧', desc:'A secure alcove for the Millennium Items. Resting here restores duel spirit (+300 LP next duel) and reveals relic stories.'},
      {id:'trophyShelf', name:'Card-Display Trophy Shelf', price:220, glyph:'♛', desc:'Frames cards and trophies from defeated Circuit rivals and champions.'},
      {id:'overlook', name:'Coastal Overlook Bench', price:180, glyph:'☀', desc:'A sunset bench facing the sea. Unlocks the overlook proposal and wedding cutscene, and private evening conversations.'},
      {id:'library', name:'Harbor Library', price:260, glyph:'▤', desc:'A quiet room of books. Adds +10% coins to every duel victory.'},
      {id:'duelWing', name:'Duel Wing', price:320, glyph:'⚔', desc:'A private practice table. Ultima begins every duel turn with +1 energy.'},
      {id:'garden', name:'Lantern Garden', price:240, glyph:'✿', desc:'A lantern-lit garden. Shop gifts cost 15% less.'},
      {id:'familyRoom', name:'Family Room', price:300, glyph:'⌂', desc:'A warm room prepared in advance. Required before planning a family.'}
    ]
  };
  const ESTATE_TIERS = {
    cliff:{id:'cliff',name:'Crescent Cliff Villa',price:1450,rooms:['rooftop','dock','vault']},
    sovereign:{id:'sovereign',name:'Starfall Sovereign Estate',price:2800,rooms:['rooftop','dock','vault','greenhouse','workshop','lounge']}
  };
  const HOUSE_ROOM_DEFS = [
    {id:'rooftop',name:'Private Rooftop Duel Arena',glyph:'⚔',price:620,desc:'An open-air cliffside arena with procedural holographic rings. Invite Yugi, Joey, Mai, or your partner for zero-risk practice duels.',duel:true},
    {id:'dock',name:'Private Harbor Dock & Boat',glyph:'⚓',price:700,desc:'A timber pier and private cruiser for sunset dates, tournament trips, fishing, and a one-time hidden treasure find.',dock:true},
    {id:'vault',name:'Vault & Secret Millennium Archive',glyph:'◈',price:780,desc:'A sealed stone chamber for forbidden cards and lore tablets. Requires progress in the Millennium Items questline.',vault:true,storyGate:true},
    {id:'greenhouse',name:'Greenhouse & Moonlit Garden',glyph:'✿',price:680,desc:'Grow spirit herbs with your partner and craft single-use charms for tournament duels.',garden:true},
    {id:'workshop',name:'Armory & Custom Workshop',glyph:'⛭',price:820,desc:'Display all 14 Duel Disks and 14 outfits. Upgrade your favorite Disk’s passive with Duel Coins.',workshop:true},
    {id:'lounge',name:'Guest Lounge & Duelist Tavern Room',glyph:'♜',price:590,desc:'A fireplace, pool table, arcade cabinet, rumors, allies, and reactions shaped by Ultima’s remembered choices.',lounge:true}
  ];
  const DUEL_DISKS = [
    {id:'crescentStandard',name:'Crescent Standard Disk',source:'Starter • already equipped',shape:'standard',primary:'#c5d5d6',accent:'#43d2c1',passive:{lp:100}},
    {id:'battleCityClassic',name:'Battle City Classic Disk',source:'Found in the Crescent Harbor pier chest',shape:'wing',primary:'#b7c7d1',accent:'#73d8ed',passive:{atk:100}},
    {id:'kaibaCorpPrototype',name:'KaibaCorp High-Tech Prototype',source:'Harbor Shop • 1,500 Duel Coins',shape:'sleek',primary:'#e3eef5',accent:'#34d9f1',price:1500,passive:{atk:150}},
    {id:'academyRed',name:'Academy Red / Slifer Disk',source:'Found in the hidden cliffside chest',shape:'crimson',primary:'#aa293b',accent:'#ff6e59',passive:{atk:200}},
    {id:'academyYellow',name:'Academy Yellow / Ra Disk',source:'Win an Open Qualifier round',shape:'gold',primary:'#d6aa3e',accent:'#ffeb87',passive:{coins:.05}},
    {id:'academyBlue',name:'Academy Blue / Obelisk Disk',source:'Clear a Quarterfinal round',shape:'blue',primary:'#245bb0',accent:'#6bb5ff',passive:{shield:1}},
    {id:'chaosShadow',name:'Chaos Shadow Disk',source:'Dark / ruthless choice remembered by NPCs',shape:'jagged',primary:'#241b38',accent:'#bf53ff',passive:{atk:250,energy:1}},
    {id:'orichalcosSeal',name:'Orichalcos Seal Disk',source:'Waking the Dragons • break the Shadow Barrier',shape:'hex',primary:'#237b56',accent:'#79f6a8',passive:{shield:1}},
    {id:'cyberneticPhoton',name:'Cybernetic Photon Disk',source:'Complete the Virtual World Siege',shape:'segments',primary:'#187cbb',accent:'#5cf3ff',passive:{energy:1}},
    {id:'crimsonDragonWing',name:'Crimson Dragon Wing Disk',source:'Win the Grand Championship',shape:'dragon',primary:'#962b38',accent:'#ff9a48',passive:{atk:200,lp:100}},
    {id:'darkMagicianArcane',name:'Dark Magician Arcane Disk',source:'Yugi friendship or Dark Magician Girl affinity 50+',shape:'rune',primary:'#57418c',accent:'#e2beff',passive:{draw:1}},
    {id:'millenniumSovereign',name:'Millennium Sovereign Disk',source:'Complete the Seven Millennium Items questline',shape:'ancient',primary:'#b98d3e',accent:'#ffebad',passive:{lp:200,atk:100}},
    {id:'partnerSoulbound',name:'Partner’s Soulbound Disk',source:'Marry a partner • matches her signature palette',shape:'heart',primary:'#dc758f',accent:'#ffd8e4',passive:{lp:200,draw:1},partnerPalette:true},
    {id:'starfallEternalOmega',name:'Starfall Eternal Omega Disk',source:'Win the Starfall Legends Exhibition',shape:'prism',primary:'#74dbe0',accent:'#ffe68f',passive:{lp:200,atk:100,energy:1}}
  ];
  const OUTFIT_CATALOG = [
    {id:'crescentInitiate',name:'Crescent Initiate Coat',source:'Starter • default',coat:'#275f68',trim:'#e5c777',style:'coat'},
    {id:'harborCasual',name:'Harbor Casual Streetwear',source:'Harbor Shop • 800 Duel Coins',price:800,coat:'#35636d',trim:'#e8b965',style:'open'},
    {id:'battleCityVest',name:'Battle City Sleeveless Vest',source:'Found in a Harbor alley chest',coat:'#21354b',trim:'#b8cbd7',style:'vest'},
    {id:'academyRedBlazer',name:'Academy Red Blazer',source:'Harbor Shop • 1,200 Duel Coins',price:1200,coat:'#8d283c',trim:'#e4c878',style:'blazer'},
    {id:'academyYellowBlazer',name:'Academy Yellow Blazer',source:'Win an Open Qualifier round',coat:'#bd9633',trim:'#fff0a0',style:'blazer'},
    {id:'academyBlueCoat',name:'Academy Blue Obelisk Coat',source:'Clear a Semifinal round',coat:'#243d68',trim:'#dce8f1',style:'coat'},
    {id:'harborChampionLongcoat',name:'Harbor City Champion Longcoat',source:'Win the Harbor City Finals',coat:'#d9e0df',trim:'#b5c3cb',style:'longcoat'},
    {id:'virtualCyberArmor',name:'Virtual Cyber Armor',source:'Complete the Virtual World Siege',coat:'#182d3c',trim:'#47e7fa',style:'armor'},
    {id:'dragonHunterLeather',name:'Dragon Hunter Leather Coat',source:'Complete Waking the Dragons',coat:'#592c32',trim:'#de634f',style:'scaled'},
    {id:'shadowAbyssalCloak',name:'Shadow-Touched Abyssal Cloak',source:'Dark choice-memory milestones',coat:'#211b2d',trim:'#b65bea',style:'cloak'},
    {id:'millenniumPriestRobes',name:'Millennium Priest Robes',source:'Complete the Seven Millennium Items questline',coat:'#eee6d2',trim:'#d3ad56',style:'robes'},
    {id:'pharaohCeremonialRegalia',name:'Pharaoh’s Ceremonial Regalia',source:'Complete Dawn of the Duel',coat:'#594078',trim:'#e8c95c',style:'cape'},
    {id:'harborWeddingTuxedo',name:'Harbor Wedding & Date Tuxedo',source:'Buy the Harbor House or marry',coat:'#20242b',trim:'#e6c775',style:'formal'},
    {id:'starfallSovereignArmor',name:'Starfall Legend Sovereign Armor',source:'Post-Game Legends Exhibition or 6,000 Duel Coins',price:6000,coat:'#c2b675',trim:'#f7eece',style:'armor'}
  ];
  const villaReady = () => !!state.house.owned && ['relics','trophyShelf','overlook'].every(id => state.house.upgrades.includes(id));
  const houseTrophies = () => {
    const defs = [
      ...Object.entries(TOURNAMENTS).filter(([,t]) => state.tournaments[t.id]?.champion).map(([id,t]) => ({id:`cup-${id}`, name:`${t.name} Trophy`, glyph:'♛', note:'Champion of the Starfall Circuit.'})),
      ...Object.keys(state.won).filter(id => state.won[id] && npcById(id)).map(id => ({id:`rival-${id}`, name:`${npcById(id).name} Duel Plate`, glyph:'⚔', note:'Defeated rival on the harbor circuit.'}))
    ];
    return state.house.trophies.concat(defs.filter(d => !state.house.trophies.some(t => t.id === d.id)));
  };
  const WIFE_GREETINGS = {
    mira: 'Mira sets her compass beside the tea. “The chart says we’re exactly where we chose to be. How was your morning, Ultima?”',
    ivy: 'Ivy calls from the kitchen with a smile in her voice. “I saved the good cups for you. Don’t tell me you’ve been dueling again without eating.”',
    mai: 'Mai leans against the doorframe, tossing a coin. “You’re home. Good. I was beginning to think the harbor had stolen you back.”',
    tea: 'Tea has a fresh pot ready. “I kept this one warm for you. Tell me everything—even the parts where you almost lost.”',
    serenity: 'Serenity greets you at the steps, steady and bright. “I practiced a little today. Want to sit for a while before the next round?”',
    ishizu: 'Ishizu lifts her eyes from a worn tablet. “No vision told me you would return just now. It is good to see you with my own eyes.”',
    whimsy: 'Whimsy drifts down from the rafters in a shower of warm ink. “Welcome home! I didn’t turn the whole house into a toon joke. Much.”',
    necrova: 'Necrova keeps the silver lamp lit in the window. “The house is quiet, but not empty. I am glad you came back to it.”',
    sienna: 'Sienna traces a fresh pencil line on the map table. “I added the lantern by our door. Come tell me what the road looked like today.”',
    maren: 'Maren sets a cup beside your chair. “The watch can wait a moment. It is good to have someone come home to.”',
    vesper: 'Vesper turns from the coastal window with a grin. “Wind’s favorable today. Stay a minute, then we’ll see what the circuit brings.”',
    rebecca: 'Rebecca looks up from a careful ledger with a soft smile. “The numbers all balance today—mostly because you came home. Tea’s on the table.”',
    vivian: 'Vivian sets aside her strategy notes. “No sabotage, no emergency meetings. Just us for a little while. I could get used to this.”',
    darkMagicianGirl: 'Dark Magician Girl’s glow warms the room. “I made tea this time—no spell, just practice. Welcome home, Ultima.”'
  };
  const WIFE_CHEERS = {
    mira: '“Look at you, Ultima! I knew you had that duel in you!”',
    ivy: '“That play was pure shop-talk genius. I’m putting it in the ledger!”',
    mai: '“Now that’s how you read a field. Don’t let the crowd go to your head.”',
    tea: '“You did it! I knew you could—I never stopped believing!”',
    serenity: '“That was amazing. I’m so glad I got to watch you play.”',
    ishizu: '“The future shifted in your favor because you chose wisely.”',
    whimsy: '“Encore! Though honestly, you had me at Turn 1.”',
    necrova: '“Steady hands, steady heart. The valley could learn from that.”',
    sienna: '“I’m drawing that winning play into the margin of my map.”',
    maren: '“A clean, patient victory. The pines approve.”',
    vesper: '“Now that was a duel worth the wind!”',
    rebecca: '“The odds said that was close. You still made every number bend your way!”',
    vivian: '“Clean play under pressure. That is how a championship is truly won.”',
    darkMagicianGirl: '“Your heart led every turn—I could feel it in the cards!”'
  };
  const PARTNER_RELIC_PASSIVES = {
    lp: {name:'Vow of the Harbor', type:'lp', value:300, desc:'Married partner grants +300 starting LP.'},
    shield: {name:'Heart’s Ward', type:'shield', value:1, desc:'Married partner grants 1 starting damage shield.'},
    draw: {name:'Shared Heart of the Cards', type:'draw', value:1, desc:'Married partner lets Ultima draw 1 extra card at duel start.'},
    energy: {name:'Harbor Momentum', type:'energy', value:1, desc:'Married partner grants +1 energy every turn.'},
    atk: {name:'Oath of the Duelist', type:'atk', value:150, desc:'Married partner grants +150 ATK to all monsters.'}
  };
  const HEROINE_PASSIVES = {
    rebecca: {name:'Rebecca’s Firewall Ward', type:'shield', value:1, lp:200, desc:'Married partner grants 1 starting damage shield and +200 LP.'},
    vivian: {name:'Vivian’s Dragon Circuit', type:'energy', value:1, atk:100, desc:'Married partner grants +1 energy every turn and +100 ATK.'},
    darkMagicianGirl: {name:'Dark Magician Girl’s Arcane Spark', type:'draw', value:1, atk:150, desc:'Married partner grants 1 extra starting card and +150 ATK.'}
  };
  const wifePassive = () => {
    const id = state.house.spouse;
    if (!id) return null;
    if (HEROINE_PASSIVES[id]) return HEROINE_PASSIVES[id];
    const kind = ({mira:'shield', ivy:'energy', mai:'atk', tea:'lp', serenity:'lp', ishizu:'draw', whimsy:'draw', necrova:'shield', sienna:'draw', maren:'shield', vesper:'atk'})[id] || 'lp';
    return {...PARTNER_RELIC_PASSIVES[kind], name:`${HEROINE_PROFILES.find(h=>h.id===id)?.name || 'Partner'}'s ${PARTNER_RELIC_PASSIVES[kind].name}`};
  };
  const spouseName = () => HEROINE_PROFILES.find(h => h.id === state.house.spouse)?.name || null;
  const eveningGuestOptions = () => HEROINE_PROFILES.filter(h => (state.heroineBonds[h.id]?.affinity || 0) >= 30);
  const EVENING_CONVERSATIONS = {
    mira:'Mira spreads a hand-drawn coastline across the table. “I used to think home was somewhere you arrived. With you, it feels like somewhere we keep choosing.”',
    ivy:'Ivy sets two cups down and laughs. “I spent years counting every coin. Tonight I’m counting the quiet moments instead. You’re bad for my ledger and good for my heart.”',
    mai:'Mai watches the harbor lights, her voice softer than usual. “I don’t need anyone to fight my battles. I just... want you beside me when I choose which ones matter.”',
    tea:'Tea curls her hands around a warm cup. “I used to think being brave meant never being scared. You make it easier to say when I am—and to stay anyway.”',
    serenity:'Serenity smiles into the lamplight. “You never rush me. Some days I still need a slow step, and somehow you make that feel like the right pace for both of us.”',
    ishizu:'Ishizu looks past the window to the dark water. “A vision can show a storm, but it cannot decide who stands beside you. That choice is mine, and I am glad it led here.”',
    whimsy:'Whimsy dims her ink-glow until the room feels like an ordinary evening. “No audience, no trick, no performance. Just me, and you, and the sea. I could get used to this.”',
    necrova:'Necrova sits where the lamp reaches the floor. “I kept watch over endings for so long. Tonight I am learning what it means to be expected at a beginning.”',
    sienna:'Sienna shows Ultima a fresh pencil mark beside the cottage. “This is the first route I drew because I wanted to stay, not because I had to leave.”',
    maren:'Maren rests her hands in her lap, unhurried. “For once I am not on duty. I am simply here, with you. I had forgotten how good ordinary company feels.”',
    vesper:'Vesper leans toward the coastal breeze. “The wind can change in a heartbeat. I’m learning that some things don’t have to—not when we choose them every day.”',
    rebecca:'Rebecca closes her ledger and meets Ultima’s eyes. “I spent so long trusting numbers because people were unpredictable. You are the first variable I’m glad I can’t calculate.”',
    vivian:'Vivian sets two cups by the overlook rail. “I planned for every outcome except this one: an evening where nobody needs to be guarded. Stay a little longer.”',
    darkMagicianGirl:'Dark Magician Girl sits beside Ultima, her glow soft as candlelight. “When I first manifested, I thought I had to be brave all the time. With you, I can just be here.”'
  };
  const PROPOSAL_CUTSCENES = {
    mira:'The sunset lays gold across the coastal overlook. Mira turns from the water as Ultima takes out the Promise Ring. “Ultima... you charted every road back to me.” Her eyes shine. “Yes. I choose this harbor, and I choose you.”',
    ivy:'The lantern by the bench flickers to life. Ivy covers her mouth, then laughs through the surprise. “You spent all those duel coins on a house, and still had one more promise for me? Yes. Yes, Ultima.”',
    mai:'Mai holds the sea wind in her hair and looks at the ring for a long moment. “No price, no trick, no stage.” She takes his hand. “I’ll have you know this is the best gamble you ever made. Yes.”',
    tea:'Tea’s eyes fill with tears before he even finishes speaking. “I hoped, but I didn’t want to presume.” She squeezes his hands. “Yes. Every ordinary morning with you is the prize.”',
    serenity:'Serenity steps closer, steady and unhurried. “You asked me, instead of deciding for me. That is why I can say yes with all my heart.” The sun slips lower as their hands meet.',
    ishizu:'Ishizu regards the Promise Ring as if reading a future written in gold. “No vision required this. We chose it.” She smiles. “Yes, Ultima. I will walk this life beside you.”',
    whimsy:'Whimsy’s ink lights turn from rose to warm gold. “You promised me a stage where I could just be me... and now this?” She presses her forehead to his. “Yes. A thousand times yes.”',
    necrova:'Necrova stands quietly in the sunset, her cloak moving in the salt air. “I have stood beside many endings. This is the first future I have chosen for myself. Yes.”',
    sienna:'Sienna touches the ring, then the new line she drew toward the sea. “You made room for me in a map of your future. Yes—let’s draw the rest together.”',
    maren:'Maren looks from the overlook to the lanterns of the cottage. “A watch shared is lighter than a watch borne alone. Yes, Ultima. I choose home with you.”',
    vesper:'Vesper’s grin softens into something quieter. “I thought the best thing in the world was winning the Finals. Turns out it was someone waiting at the overlook. Yes.”',
    rebecca:'Rebecca studies the Promise Ring as if checking a proof, then smiles. “Every calculation led here, and I still choose it freely. Yes, Ultima.”',
    vivian:'Vivian looks past the championship banners to the sea. “I thought my sister’s legacy was the only thing worth protecting. Now I have a future of my own to choose. Yes.”',
    darkMagicianGirl:'Dark Magician Girl’s eyes shine with unguarded wonder. “A real promise, not written by a spell? I choose you with my own heart. Yes!”'
  };
  const WEDDING_CUTSCENES = {
    mira:'Ultima and Mira exchange vows at the coastal overlook with Yugi and the harbor friends watching. She laughs through her vows, slips the Promise Ring beside her wedding band, and whispers, “Every road home leads to you.”',
    ivy:'Ivy closes the shop early for the first time in years. At the overlook she promises to keep one shelf in the cottage for whatever future they build together, and teases Ultima that the honeymoon is on the house.',
    mai:'Mai stands tall in the sunset, holding Ultima’s hands without hesitation. “I’m still my own duelist,” she says with a smile. “I’m just choosing to share the table with you.”',
    tea:'Tea’s vows are gentle and steady. She promises to keep the tea warm and the courage honest between them, while Yugi cheers loudest from the path above.',
    serenity:'Serenity takes each vow at her own pace, and the harbor respects it. “Thank you for waiting for my yes,” she says, and the sunset seems to linger with her.',
    ishizu:'Ishizu speaks her vows with the calm of someone who has read many possible futures and chosen this one freely. The relics at Ultima’s belt catch the last light like quiet witnesses.',
    whimsy:'Warm ink-light curls around the overlook as Whimsy speaks her vows in her own clear voice. “No performance. No card. Just us, because we chose it.”',
    necrova:'Beneath the rose-gold sky, Necrova’s voice is steady as stone. “I choose a beginning with you, freely, in this life and every choice after.”',
    sienna:'Sienna marks the overlook on her map as the place two routes became one. “I promise to keep drawing with you,” she says, and kisses the Promise Ring before the vows.',
    maren:'Maren lays down her watch lantern for one evening and takes Ultima’s hands. “I will share the vigil and the ordinary mornings, as equals.”',
    vesper:'Vesper lifts her glass to the coastal wind. “Whatever bracket comes next, we play it together. That’s the only championship I want.”',
    rebecca:'Rebecca signs the harbor ledger beside her wedding vows and laughs softly. “A record I never want corrected. I choose you, Ultima, in every chapter.”',
    vivian:'Vivian promises to keep the championship banners for the whole harbor, not for her name alone. “We build a legacy together now—one choice at a time.”',
    darkMagicianGirl:'Magical light curls around the overlook as Dark Magician Girl speaks her vows in her own voice. “No card, no summon, no command. Just me, choosing you.”'
  };
  const HOUSE_LINES = {
    mira: 'Mira has pinned a hand-drawn chart of the island over the mantel, with a tiny lantern in the corner marked “home.”',
    whimsy: 'Whimsy’s ink-stars drift along the ceiling beams, gathering brightest over the kitchen table whenever someone laughs.',
    necrova: 'Necrova keeps a small silver lamp burning in the window. “So the dark knows this is a welcome place,” she says.'
  };
  const CHIPS = [
    {x:520,y:300}, {x:820,y:260}, {x:1250,y:300}, {x:1750,y:560},
    {x:1880,y:820}, {x:1650,y:1130}, {x:1180,y:1260}, {x:720,y:600}
  ];
  const ZONES = [
    {id:'town', name:'CRESCENT HARBOR — TOWN SQUARE', short:'TOWN SQUARE', glyph:'✦', color:'#eac779', x:900, y:1080, r:620,
      desc:'Cobblestone plazas, a central fountain, market stalls, street lamps, and Ivy’s Card Shop.', spawn:{x:900,y:1080}, links:['boardwalk','estate','coliseum']},
    {id:'boardwalk', name:'CRESCENT HARBOR — BOARDWALK PIER', short:'BOARDWALK PIER', glyph:'⚓', color:'#7dcbb0', x:340, y:620, r:620,
      desc:'Wooden docks over shimmering water, moored sailboats, cargo crates, the lighthouse, and a sunset bench.', spawn:{x:420,y:640}, links:['town','forest','skytower']},
    {id:'estate', name:'CRESCENT HARBOR — CLIFFSIDE ESTATE', short:'CLIFFSIDE ESTATE', glyph:'⌂', color:'#8ed3b3', x:1180, y:940, r:620,
      desc:'Multi-level stone terraces, garden hedges, a private boat dock, and Ultima’s Harbor House.', spawn:{x:1120,y:1000}, links:['town','forest','coliseum','neon']},
    {id:'coliseum', name:'STARFALL — TOURNAMENT COLISEUM', short:'TOURNAMENT COLISEUM', glyph:'♛', color:'#f0c878', x:1400, y:1270, r:620,
      desc:'Tiered marble stands, glowing holographic duel platforms, rival waiting rooms, and bracket banners.', spawn:{x:1360,y:1240}, links:['town','estate','neon']},
    {id:'forest', name:'WHISPERING FOREST & ANCIENT RUINS', short:'WHISPERING FOREST', glyph:'☽', color:'#b5a2e8', x:1520, y:420, r:620,
      desc:'Pine and sakura trails, mossy stone pillars, golden spirit pyreflies, and the Millennium Shrine.', spawn:{x:1520,y:470}, links:['boardwalk','estate','neon','skytower']},
    {id:'neon', name:'NEON HARBOR CITY & UNDERGROUND ALLEY', short:'NEON HARBOR CITY', glyph:'◈', color:'#e78fb6', x:1850, y:980, r:620,
      desc:'Glowing neon blocks, elevated walkways, an arcade strip, and the Rare-Hunter Backroom alley.', spawn:{x:1780,y:960}, links:['estate','coliseum','forest','skytower']},
    {id:'skytower', name:'KAIBACORP SKY-TOWER & DOMINO OVERLOOK', short:'KAIBACORP SKY-TOWER', glyph:'⌁', color:'#7cc4ff', x:760, y:330, r:620,
      desc:'Illuminated glass-and-steel towers, a blue holographic duel helipad, security patrols, card terminals, and a panoramic skybridge.', spawn:{x:760,y:360}, links:['boardwalk','forest','neon']}
  ];
  const ZONE_BY_ID = Object.fromEntries(ZONES.map(z => [z.id, z]));
  const TAG_PARTNERS = [
    {id:'yugi',name:'Yugi Muto',theme:'magic'},
    {id:'kaiba',name:'Seto Kaiba',theme:'dragon'},
    {id:'joey',name:'Joey Wheeler',theme:'warrior'},
    {id:'tea',name:'Tea Gardner',theme:'magic'},
    {id:'mai',name:'Mai Valentine',theme:'wind'},
    {id:'serenity',name:'Serenity Wheeler',theme:'magic'},
    {id:'ishizu',name:'Ishizu Ishtar',theme:'grave'},
    {id:'rebecca',name:'Rebecca Hawkins',theme:'magic'},
    {id:'vivian',name:'Vivian Wong',theme:'wind'},
    {id:'darkMagicianGirl',name:'Dark Magician Girl',theme:'magic'}
  ];
  const TAG_LADDER = [
    {name:'Opening Tag Qualifier',opp1:'Dockhand Duelist',opp2:'Harbor Scout',theme:'warrior',coins:180},
    {name:'Circuit Tag Quarterfinal',opp1:'Rare Hunter Ace',opp2:'Toon Duelist',theme:'rare',coins:260},
    {name:'Coliseum Tag Semifinal',opp1:'Joey & Tristan',opp2:'Mai & Sienna',theme:'wind',coins:360},
    {name:'Grand Tag Final',opp1:'Yugi & Kaiba',opp2:'Pharaoh’s Echo',theme:'dragon',coins:520},
    {name:'Champion Tag Gauntlet',opp1:'Seto Kaiba',opp2:'The Manifested Pharaoh',theme:'crown',coins:780}
  ];
  const ZONE_DIALOGUE = {
    tea:{town:'Tea adjusts her duelist jacket by the fountain. “This square always feels like the start of something.”',boardwalk:'Tea walks the boardwalk with Serenity, listening to the waves. “I like this part of the harbor—nobody is in a hurry to win anything.”',estate:'Tea admires the estate hedges. “Your home keeps getting warmer every time I visit, Ultima.”',coliseum:'Tea waves to the spectators from the arena steps. “I love hearing the crowd cheer for a fair duel.”'},
    serenity:{boardwalk:'Serenity points toward the lighthouse. “The walk here helps me breathe. We can just look at the water for a while.”',town:'Serenity lingers near the market stalls. “Tea and I were talking about the festival performance. Would you help us gather crystals?”',coliseum:'Serenity watches the holographic duel platforms. “I used to be frightened of crowds. Now I just want to play well.”'},
    mai:{coliseum:'Mai sharpens her stance beside the coliseum archway. “Training before the next bracket. Don’t tell me you’re here to warm up.”',boardwalk:'Mai leans on the pier rail, Harpie feathers glinting. “The wind off the water is the only honest opponent around here.”',town:'Mai scans the square with a practiced eye. “Keep your cards close. The harbor has more hunters than it admits.”'},
    ishizu:{forest:'Ishizu meditates before the mossy pillars, the Millennium Necklace dim. “The ruins remember every promise made beneath these stones.”',neon:'Ishizu watches the neon alley warily. “A foreseen shadow walks here, but the future is not a verdict.”',town:'Ishizu studies the fountain lights. “Even an ordinary square can be a crossroads, Ultima.”'},
    rebecca:{town:'Rebecca sorts notes beside the market stalls. “I promised myself no data today. So tell me something unexpected instead.”',estate:'Rebecca skims a research ledger on the estate terrace. “Your harbor has better records thanhalf the archives I’ve seen.”',neon:'Rebecca eyes the arcade strip. “That cabinet’s scoring model is fascinating. I’m strictly observing. …All right, one game.”'},
    vivian:{estate:'Vivian reviews a tournament bracket beneath the estate lanterns. “A champion should know when to rest as well as when to press.”',coliseum:'Vivian stands at the coliseum balustrade. “Every rival here has a story. Yours is the one the crowd keeps retelling.”',town:'Vivian pauses by the fountain. “No strategy notes for a few minutes. Just the square and the sea air.”'},
    darkMagicianGirl:{forest:'Dark Magician Girl’s glow drifts between the sakura trees. “These spirit lights feel like old spells that learned to be gentle.”',town:'Dark Magician Girl twirls beside the fountain. “I challenged the fountain to a sparkle contest. I think I won.”',estate:'Dark Magician Girl peers into the Harbor House windows. “It smells like cinnamon and fresh cards in there. I love visiting.”'},
    kaiba:{skytower:'Seto Kaiba stands at the blue-lit helipad, Blue-Eyes at his side. “The Solid Vision array is live. If your deck can survive it, we’ll talk about a real match.”',neon:'Kaiba’s security sweep passes the neon district. “I don’t tolerate rogue duel systems hijacking my city’s grid.”'},
    mokuba:{skytower:'Mokuba checks the card terminals beside the skybridge. “Seto built this tower to push dueling forward. Want a practice round on the helipad?”'},
    rebecca:{skytower:'Rebecca calibrates a holographic terminal. “KaibaCorp’s breach data is fascinating—and worrying. Come look at these numbers with me.”'}
  };
  const LIVING_EVENTS = [
    {id:'streetDuel',zone:'town',title:'A street duel draws a crowd',body:(rep)=>rep<0?'The crowd hushes and steps aside as Ultima approaches; someone mutters about the matches he won with shadow power.':'A ring of townsfolk cheers as two duelists trade opening hands in the square. They call for Ultima to referee.'},
    {id:'nightMerchant',zone:'boardwalk',title:'A rare-card merchant opens a pier stall',body:()=>'A hooded collector spreads a velvet cloth on the boardwalk. “One night only, friend. A shimmering foil for a fair price.”'},
    {id:'scenicWalk',zone:'estate',title:'A quiet walk by the sea',body:(rep,partner)=>`${partner} waits by the estate overlook. “No brackets, no crowds. Just one walk together before the next round.”`}
  ];
  const DIFFICULTIES = {
    story:{name:'Story', desc:'Forgiving opponents, +25% duel rewards, and half coin penalties.', oppLp:-500, oppAtk:-100, reward:1.25, penalty:.5},
    standard:{name:'Standard', desc:'Balanced duels, rewards, and Shadow Game stakes.', oppLp:0, oppAtk:0, reward:1, penalty:1},
    veteran:{name:'Veteran', desc:'Stronger decks, +15% opponent ATK, and harsher stakes.', oppLp:500, oppAtk:150, reward:.9, penalty:1.25},
    shadow:{name:'Shadow', desc:'Optimized opponents, high-risk penalties, and lower duel income.', oppLp:1000, oppAtk:300, reward:.75, penalty:1.5}
  };
  // Progressive Arc 3–6 enemy scaling, Star Chip awards, and Duel Coin payouts.
  const ARC_TIERS = {
    3:{name:'Virtual World Siege', lp:500, atk:100, coinMult:1.25, chips:2, power:1},
    4:{name:'Waking the Dragons', lp:900, atk:180, coinMult:1.4, chips:3, power:2},
    5:{name:'Grand Championship', lp:1300, atk:250, coinMult:1.6, chips:4, power:3},
    6:{name:'Dawn of the Duel', lp:1700, atk:320, coinMult:1.8, chips:5, power:4}
  };

  // ---------------------------------------------------------------------------
  // State, save/load
  // ---------------------------------------------------------------------------
  const relation = () => ({affection:0, choices:{}, dated:false, datedSpots:[], sceneSeen:false, engaged:false, married:false, incarnationQuest:false, incarnated:false, children:[], familyPlan:null});
  const freshState = () => ({
    version:4, started:false, x:900, y:1080, dir:'down', muted:false, difficulty:'standard',
    money:120, chips:2, cards:[...STARTING_CARDS], ownedShop:{}, won:{}, talked:{}, dialogueChoices:{},
    duelCount:0, rematchWins:0, shopBuys:0, deck:'grave', deckSealed:false, chipsFound:[],
    shadowWins:{hunter:0,special:0}, story:{
      yugi:false, grandfatherRescued:false, ceremonialDone:false,
      harborOath:false, rodWhisper:false, keeperWarning:false, ringWhisper:false, estatePlan:false,
      grandpaHome:false, sevenRelics:false, afterCeremony:false, starfallBegins:false,
      archiveFound:false, lamplighterMet:false, lampsLit:0, regentConfronted:false, covenantDone:false,
      covenantChoice:null, epilogueDone:false,
      bookOfNames:false, witnessTide:false, witnessInk:false, witnessWatch:false, bookSealed:false,
      morningAfter:false, bookChoice:null,
      virtualSiegeBegins:false, virtualDuelists:false, bigFiveConspiracy:false, virtualBreakout:false,
      dragonsAwaken:false, rescueFallenAllies:false, legendaryDragons:false, breakShadowBarrier:false,
      grandChampionship:false, sabotagePlot:false, showcaseWithYugi:false,
      millenniumMemoryWorld:false, shadowKingZorc:false, dawnOfTheDuel:false,
      ringAndRodTest:false, scaleAndKeyTrial:false, eyeAndNecklace:false,
      echoesWronged:false, unsealedRemnant:false, duelistLegacy:false, interludeDomino:false, sunkenTemple:false
    },
    storyLog:[], storyTalks:{}, storyProgress:{},
    majorChoices:{}, morality:0, reputation:0,
    items:{puzzle:false,eye:false,rod:false,ring:false,scale:false,key:false,tauk:false},
    itemsEarned:{puzzle:false,eye:false,rod:false,ring:false,scale:false,key:false,tauk:false},
    pendingRecovery:null, recoveries:[], relicTalks:{},
    relationships:{mira:relation(), whimsy:relation(), necrova:relation()},
    heroineBonds:Object.fromEntries(HEROINE_PROFILES.map(h=>[h.id,freshHeroineBond()])),
    inventory:{gifts:{}, ring:0, promiseRing:false},
    house:{owned:false, upgrades:[], estates:[], roomUnlocks:[], activeRoom:'rooftop', trophies:[], rested:false, spiritBonus:0, spouse:null, eveningGuests:[], proposalCutscene:false, weddingCutscene:false, weddingDate:null, dailyGreetings:{}, spouseMealReady:false, homeScenes:{}, reckoningPending:false, homeRedemptionActive:false, homeRedemptionProgress:0, homePeaceRestored:false, familyCrestSeen:false, maiSunsetUnlocked:false, dockTreasureClaimed:false, dockFishingTrips:0, boatDates:0, herbs:0, charms:0, cardShards:0, diskLevels:{}, favoriteDisk:'crescentStandard', equippedDisk:'crescentStandard', loungeGames:0, practiceRecord:{}, unlockedDisks:['crescentStandard'], unlockedOutfits:['crescentInitiate'], equippedOutfit:'crescentInitiate', companionStyle:'classic', companionOutfits:{yugi:'classic',wife:'classic'}, lounge:{companion:'yugi',poolWins:{},puzzleSolved:{},puzzleSelection:[],puzzleIndex:0,arcadeHighScore:0,arcadeScores:[]}},
    crest:false, ngPlus:0, darkSurgeUses:0, soulChambers:{}, journalTab:'story', foilCards:[], sideQuestLog:{},
    tagTeam:{round:0,wins:0,champion:false,partner:'yugi'},
    epilogue:{forgiven:{}, homeActivities:{}, dates:{}, mentorLesson:null, monument:false},
    tournaments:{rookie:{wins:0,champion:false,roundsCleared:0,history:[]}, shrine:{wins:0,champion:false,roundsCleared:0,history:[]}, champions:{wins:0,champion:false,roundsCleared:0,history:[]},virtual:{wins:0,champion:false,roundsCleared:0,history:[]},grand:{wins:0,champion:false,roundsCleared:0,history:[]}},
    activeTournament:null, collectedMoney:0
  });
  const mergeDeep = (base, saved) => {
    if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
    if (base && typeof base === 'object') {
      const out = {...base};
      if (saved && typeof saved === 'object') {
        for (const k of Object.keys(saved)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
          out[k] = k in base ? mergeDeep(base[k], saved[k]) : saved[k];
        }
      }
      return out;
    }
    return saved === undefined ? base : saved;
  };
  const loadGame = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 4) return null;
      return mergeDeep(freshState(), saved);
    } catch (err) { return null; }
  };
  const savedGame = loadGame();
  let state = savedGame || freshState();
  const unlockPromiseRingIfEarned = () => {
    const ready = HEROINE_PROFILES.some(h => (state.heroineBonds[h.id]?.affinity || 0) >= 100 && state.heroineBonds[h.id]?.questDone);
    if (ready && villaReady() && !state.house.spouse) state.inventory.promiseRing = true;
  };
  unlockPromiseRingIfEarned();
  let hasSave = !!savedGame;
  let selectedDifficulty = savedGame ? savedGame.difficulty : 'standard';
  const save = () => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); hasSave = true; } catch (err) {}
  };
  const diff = () => DIFFICULTIES[state.difficulty] || DIFFICULTIES.standard;
  const relicCount = () => RELICS.filter(r => state.items[r.id]).length;
  const ownedDeckIds = theme => state.cards.filter(id => cardPool[id] && (cardPool[id].theme === theme || cardPool[id].theme === 'generic'));
  const activeTheme = () => state.deckSealed ? 'reserve' : state.deck;
  const deckSize = () => 20;
  const buildBattleDeck = theme => {
    let base;
    if (theme === 'reserve') base = [...new Set(THEME_DECKS.reserve)];
    else base = ownedDeckIds(theme);
    if (!base.length) base = [0,1,2,4,5,7,8,9,10,14];
    const pool = [];
    let round = 0;
    while (pool.length < 20) {
      for (const id of base) pool.push(id);
      round++;
      if (round > 12) break;
    }
    // Fisher-Yates
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  };
  const partnerStatus = id => {
    const r = state.relationships[id];
    return r.children.length ? `Married • shared home • ${r.children.join(' and ')}` :
      r.married ? `Married${r.incarnated ? ' • corporeal bond' : ' • spirit bond'}` :
      r.engaged ? 'Proposal accepted • wedding awaits' :
      r.sceneSeen ? 'A private memory shared' : r.dated ? 'A date together' :
      r.affection >= 2 ? 'A date is available' : r.affection ? 'Growing closer' : 'Getting to know each other';
  };
  function openHeroineBond(id, note='') {
    const h = heroineById(id), b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!h || !b) return;
    const thresholds = [15, 35, 55];
    const quest = b.questDone
      ? `<div class="consent-note"><b>PERSONAL QUEST COMPLETE</b> • ${esc(h.quest)}</div>`
      : `<div class="action-row"><div class="action-copy"><b>Personal side-quest • ${esc(h.arc)}</b><small>${esc(h.quest)}</small></div><button class="primary-button" data-heroine-quest="${id}">COMPLETE QUEST WITH ${esc(h.name.toUpperCase())}</button></div>`;
    const scenes = h.scene.map((copy,i) => {
      const done = b.scenes.includes(i), ready = b.affinity >= thresholds[i];
      return `<div class="action-row"><div class="action-copy"><b>Heart-to-heart ${i+1} • ${['A first truth','What we carry','Choosing together'][i]}</b><small>${done ? 'Shared and saved: ' + esc(copy) : ready ? esc(copy) : `Unlocks at ${thresholds[i]} affinity • current affinity ${b.affinity}/100.`}</small></div>${!done && ready ? `<button class="secondary-button" data-heroine-scene="${id}" data-scene="${i}">SHARE THIS MOMENT</button>` : done ? '<span class="tag teal">SHARED</span>' : ''}</div>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">ADULT HEROINE • CONSENSUAL • ${esc(h.arc.toUpperCase())}</div><h2>${esc(h.name)} • Trust & affinity</h2><p class="modal-sub">${esc(h.name)} is an adult. Romance grows through support, honesty, and her own choices; every scene is non-graphic and can be left for later.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([h.name,'Ultima'],h.name,[[h.name,h.struggle],['Ultima',note || 'I’m here to listen, not decide for you.']],note || h.struggle)}
      ${note ? `<p class="consent-note">${esc(note)}</p>` : `<p class="dialogue-copy">${esc(h.name)}: “${esc(h.struggle.charAt(0).toUpperCase()+h.struggle.slice(1))}. I want to face it honestly, and I want my choices to stay mine.”</p>`}
      <div class="romance-status"><span class="tag gold">AFFINITY ${b.affinity}/100</span><span class="tag teal">${b.scenes.length}/3 HEART-TO-HEARTS</span><span class="tag">PERSONAL QUEST ${b.questDone?'COMPLETE':'AVAILABLE'}</span></div>
      <div class="affinity-meter" role="progressbar" aria-label="${esc(h.name)} affinity" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${b.affinity}"><span style="width:${b.affinity}%"></span></div>
      ${quest}<div class="action-list">${scenes}</div>
      <p class="consent-note">Response choices: ${[['honest','Be honest'],['supportive','Offer support'],['protective','Offer protection, only if wanted']].map(([key,label])=>b.choices[key]?`<span class="tag teal">${label} • TRUST SHARED</span>`:`<button class="secondary-button" data-heroine-response="${id}" data-response="${key}">${label}</button>`).join(' ')} Each first response adds 5 affinity. ${b.affinity>=100 && b.questDone ? villaReady() ? '<b style="color:var(--gold)">Promise Ring ready at the Harbor Villa overlook.</b>' : 'Finish upgrading the villa’s Relic Gallery, Trophy Shelf, and Overlook Bench to unlock the Promise Ring.' : ''}${state.house.spouse===id?' <b style="color:var(--rose)">Married • lives at the Harbor House.</b>':''}</p>
      <div class="modal-footer"><span class="footer-note">${esc(h.name.toUpperCase())} • AFFINITY ${b.affinity}/100 • SAVED WITH YOUR JOURNEY</span><button class="secondary-button" data-close>BACK TO HARBOR</button></div>`, 'wide romance-modal');
  }
  function resolveHeroineQuest(id) {
    const h = heroineById(id), b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!h || !b || b.questDone) return;
    b.questDone = true; b.affinity = Math.min(100,b.affinity+20);
    save(); checkPromiseRing();
    openHeroineBond(id, `Quest complete: ${h.quest} ${h.name} thanks Ultima for supporting her choices instead of taking over.`);
  }
  function resolveHeroineResponse(id,response) {
    const b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!b || !['honest','supportive','protective'].includes(response) || b.choices[response]) return;
    b.choices[response] = true; b.affinity = Math.min(100,b.affinity+5);
    const line = response==='honest' ? 'Ultima answers honestly and gives her room to answer in her own time.' : response==='supportive' ? 'Ultima offers support without making decisions for her.' : 'Ultima offers to protect her only on her terms, and accepts her answer.';
    save(); checkPromiseRing();
    openHeroineBond(id,line);
  }
  function resolveHeroineScene(id,index) {
    const h = heroineById(id), b = state.heroineBonds[id], i = Number(index);
    if (!h || !b || !Number.isInteger(i) || i<0 || i>2 || b.scenes.includes(i) || b.affinity < [15,35,55][i]) return;
    b.scenes.push(i); b.affinity = Math.min(100,b.affinity+15);
    save(); checkPromiseRing();
    openHeroineBond(id,`${h.name} shares a heart-to-heart with Ultima. ${h.scene[i]}`);
  }
  const ownedRelicCount = () => relicCount();
  // ---------------------------------------------------------------------------
  // Campaign, side activities, HUD, and modal helpers
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // Extended story scenes — a long-form second act after the original twelve chapters
  // ---------------------------------------------------------------------------
  const storyPicked = eventId => {
    const talks = state.storyTalks || {};
    for (const [slot, value] of Object.entries(talks)) if (slot.startsWith(eventId + ':')) return value;
    return null;
  };
  const STORY_EVENTS = {
    harborOath: {
      id:'harborOath', kicker:'CRESCENT HARBOR • AFTER YUGI’S REQUEST', glyph:'✧', location:'Harbor Square',
      title:'The Harbor Oath',
      objective:'Meet Yugi and the harbor friends beside the square, hear what the Rare Hunters have cost them, and choose the promise Ultima makes.',
      unlockText:'Accept Yugi’s request and open the main story first.',
      unlock:()=>!!state.story.yugi,
      isDone:()=>!!state.story.harborOath,
      complete:()=>{ state.story.harborOath = true; },
      rewards:{coins:40},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'The square after the storm',
          text:`The gold light of afternoon lies across the harbor square. Yugi sits on the low stone rail with the Puzzle cradled in both hands, and for once he is not the only one waiting.\n\nJoey is there with his sleeves rolled up. Tea has brought a thermos of tea and a first-aid kit nobody has needed yet. Tristan leans against the lamp post, watching the Shadow Docks across the water. Mai stands a little apart, arms crossed, pretending she is only passing through.\n\n“You told me you would help find my grandfather,” Yugi says quietly. “I never asked what it would cost you. So before we go any further, I want everyone here to hear what kind of promise we’re making.”`},
        {speaker:'Joey Wheeler', glyph:'★', title:'What the Hunters take',
          text:`Joey turns his duel disk over in his hands. “Rare Hunters don’t just take cards. They take the story you spent years building. A guy at the docks lost his whole Gravekeeper binder in one shadow game and hasn’t dueled since.”\n\n“The tournament circuit is supposed to be a ladder,” Tristan adds. “Not a hunting ground. But nobody official will say the Hunters’ names out loud.”\n\nMai’s eyes narrow. “Fear is how they keep the seats empty. If everyone waits for somebody else to stand up, the Hunters get to write the rules.”`},
        {speaker:'Téa Gardner', glyph:'✧', title:'A promise with a shape',
          text:`Tea pours the tea and sets a cup in front of Ultima. “An oath is only worth something if it changes what you do when it gets expensive. So what is it going to be, Ultima? What does this harbor get from you?”\n\nYugi looks up. “Whatever you choose, I’ll stand by it—as long as you can stand by it too. That’s what friendship means to me.”\n\nThe four friends wait. The tide clicks softly against the pilings below.`},
        {speaker:'Ultima', glyph:'✵', title:'The oath Ultima chooses',
          text:`Ultima looks around the circle: at Yugi’s open face, at Joey’s restlessness, at Tea’s steady gaze, at Mai watching from the edge.\n\nThis answer will be remembered. It becomes a permanent part of Ultima’s story and is recorded in the journal.`,
          choices:[
            {key:'shelter', tone:'good', label:'GOOD • OATH OF SHELTER', quote:'“No one in this harbor faces the dark alone. Not while I can stand beside them.”',
              detail:'Open-handed protection with no price attached. Permanent choice: +2 Reputation, +1 Morality, and the harbor trusts Ultima.',
              reply:`Yugi’s shoulders ease. Joey grins and puts his hand in the middle of the circle. “Now that’s a promise worth a duel!”\n\nTea sets her hand on top of his. Tristan follows. After a moment, Mai sighs and adds hers. “Fine. But I’m holding you all to it.”\n\nThe oath is not a spell or a contract. It is simply a choice, made in daylight, with witnesses.`,
              permanent:true, majorKey:'Harbor Oath', apply:()=>{ state.reputation += 2; state.morality += 1; }},
            {key:'fair', tone:'neutral', label:'NEUTRAL • OATH OF FAIR TRADE', quote:'“We watch each other’s backs, and we keep the ledger honest.”',
              detail:'Mutual aid with clear agreements. Permanent choice: +1 Reputation and 50 duel coins for the harbor watch fund.',
              reply:`Joey snorts. “A ledger. Romantic.”\n\n“It’s practical,” Ultima says. “Nobody carries the whole weight, and nobody gets forgotten.”\n\nYugi nods slowly. “That’s fair. If we all put something in, nobody has to be the hero alone.” Mai drops a few coins into the watch fund first, just to make a point.`,
              permanent:true, majorKey:'Harbor Oath', apply:()=>{ state.reputation += 1; state.money += 50; }},
            {key:'debt', tone:'bad', label:'BAD • OATH OF LEVERAGE', quote:'“I’ll protect this harbor—and everyone will remember who holds the note.”',
              detail:'Ultima turns the promise into influence. Permanent choice: +120 duel coins, −2 Reputation, −1 Morality. The harbor will remember the strings.',
              reply:`The silence lasts a beat too long.\n\nJoey’s hand drops. Tea’s expression closes like a door. Yugi still nods, because he made a promise to stand by Ultima’s choice, but there is a new distance in his eyes.\n\nMai counts out a handful of coins with a thin smile. “Leverage. At least you’re honest about it.” The coins are real. So is the chill that follows Ultima back to the rail.`,
              permanent:true, majorKey:'Harbor Oath', apply:()=>{ state.money += 120; state.reputation -= 2; state.morality -= 1; }}
          ]},
        {speaker:'Yugi Muto', glyph:'♟', title:'One table, many hands',
          text:`Yugi rises and lifts the Puzzle. “Then that’s the Harbor Oath. Whatever the Hunters bring, they don’t get to decide what we mean to each other.”\n\nBelow the square, a gull wheels toward the dark tower on the far shore. The path to the Duelist Kingdom Gate is open, but the harbor now has a voice of its own—and it remembers the shape of Ultima’s promise.`}
      ],
      end:{title:'An Oath Beside the Tide', text:`The Harbor Oath is spoken and recorded. Yugi and the others return to their posts with a new steadiness between them. Word will travel along the docks: Ultima has chosen the kind of duelist he intends to be.`},
      log:'Ultima gathered with Yugi, Joey, Tea, Tristan, and Mai at the harbor square and spoke the Harbor Oath.'
    },
    rodWhisper: {
      id:'rodWhisper', kicker:'SHADOW DOCKS • THE MILLENNIUM ROD', glyph:'♜', location:'Shadow Docks',
      title:'What the Rod Heard',
      objective:'Walk the Shadow Docks with the Millennium Rod and listen—without surrendering—to the voice that coils inside it.',
      unlockText:'Complete the Harbor Oath and win the Millennium Rod from the Hooded Rare Hunter.',
      unlock:()=>!!state.story.harborOath && !!state.itemsEarned.rod,
      isDone:()=>!!state.story.rodWhisper,
      complete:()=>{ state.story.rodWhisper = true; },
      rewards:{coins:70},
      beats:[
        {speaker:'Millennium Rod', glyph:'♜', title:'A voice below the tide',
          text:`The Shadow Docks are quiet after the Hunter’s defeat. The Millennium Rod hangs at Ultima’s side, its surface warm as a coal that refuses to cool.\n\n“You beat him fair,” the Serpent’s Will murmurs. “No command from me. No hand on your wrist. Do you know how rare that is?”\n\nA coil of thought brushes against Ultima’s mind and stops exactly at the boundary. The Rod is not used to asking permission.`},
        {speaker:'The Serpent’s Will', glyph:'♜', title:'An old remembered court',
          text:`“When I was younger—yes, the Rod can be younger—I belonged to a court beneath this island. A man named Voss wore the Regent’s chain. He wanted every promise in one ledger, every voice in one hymn. He thought peace was another word for silence.”\n\nThe tide slides over the dock steps. “He failed then. The Lamplighters shut the Archive beneath the ruins and bound it with seven lamps of story-light. But seven relics have just started to sing, Ultima. And I can feel something counting.”`},
        {speaker:'Ultima', glyph:'✵', title:'How the Rod travels',
          text:`The Rod’s attention settles on Ultima and waits. It offers no order, only a question: how will Ultima carry this thing that used to be a weapon against the will?`,
          choices:[
            {key:'listen', label:'“You speak, I weigh. That is all.”', quote:'“You can tell me what you hear, but I decide what it means.”',
              reply:`The Serpent’s Will gives a low, amused hum. “Then I will speak carefully. You are annoyingly difficult to impress, and I find I am beginning to like that.”\n\nThe ribbon of thought settles behind Ultima’s shoulder like a patient shadow.`},
            {key:'guard', label:'“Stay quiet unless silence would hurt someone.”', quote:'“If something here threatens a person, warn me. Otherwise keep your counsel to yourself.”',
              reply:`“A warden’s bargain,” the Rod says. “I have worn that voice before. I will wait, Ultima. It has been a long time since anyone asked me to be quiet for someone else’s sake.”`},
            {key:'defy', label:'“Try to order me and I’ll leave you with the Hunter.”', quote:'“I know what you are. Mind tricks work only on people who want answers more than they want freedom.”',
              reply:`The ancient voice does not flinch. “Good. If I ever forget that I am only a voice, remind me with words like those. I will not test you today.”`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'A count beneath the isle',
          text:`Ultima leaves the docks with the Rod quiet at his side. Far below the foundations of Starfall, something old has felt the first relic answer its count—and for the first time in years, it is no longer alone.`}
      ],
      end:{title:'The Rod’s Confession', text:`The Serpent’s Will has revealed a memory: a Regent named Voss, a Drowned Archive beneath Dark Ruins, and seven lamps of story-light. Sol the Watchman may know more.`},
      log:'The Millennium Rod remembered Regent Voss and the Drowned Archive beneath the ruins. Ultima chose how the Rod would be allowed to speak.'
    },
    keeperWarning: {
      id:'keeperWarning', kicker:'SHRINE HEIGHTS • THE OLD WATCH', glyph:'♜', location:'Shrine Heights',
      title:'The Keeper’s Warning',
      objective:'Find Sol the Watchman near Shrine Heights after the Shrine Invitational and ask what he knows about the lamps beneath the isle.',
      unlockText:'Win the Shrine Invitational and hear the Millennium Rod’s memory first.',
      unlock:()=>!!state.story.rodWhisper && !!state.tournaments.shrine.champion,
      isDone:()=>!!state.story.keeperWarning,
      complete:()=>{ state.story.keeperWarning = true; },
      rewards:{coins:80, reputation:1},
      beats:[
        {speaker:'Sol', glyph:'♜', title:'The watchman’s ledger',
          text:`Sol is waiting at the pine edge where the path turns up toward the shrine. He holds a battered brass lantern that does not need oil. “The Rod told you about the Archive. I can see it in the way you’re carrying yourself.”\n\nHe sets the lantern on a stump. “I was a Lamplighter before I was a watchman. There are three story-lamps guarding the Drowned Archive: one at the Harbor Beacon, one at the Archive Gate, and one here under the Star Shrine. All three have gone dark.”`},
        {speaker:'Necrova', glyph:'☥', title:'A voice from the old stone',
          text:`The air beside the pine trees cools. Necrova’s spirit gathers at the edge of the lantern light, grave-mist winding through her cloak.\n\n“The lamps do not burn oil,” she says. “They burn witness. When a harbor forgets the promises made beside it, a lamp goes dark. When a keeper stops listening, the wick grows cold. The Regent beneath the ruins only has to wait for us to become forgetful.”\n\nSol nods without surprise. He has walked these paths too long to be startled by the dead.`},
        {speaker:'Sol', glyph:'♜', title:'What waits below',
          text:`“The seal was never a wall,” Sol says. “It was a covenant. Seven relics gathered wake the Archive’s heart, and the Ceremonial Duel would ring the bell loud enough to wake the rest. I am not telling you to stop. I am telling you the cost of being ready.”\n\nHe looks up the hill toward the shrine. “Win your tournaments. Find your answers. When the star cracks above Dark Ruins, remember the lamps. They are how we hold the path open.”`},
        {speaker:'Ultima', glyph:'✵', title:'A promise to a lantern',
          text:`The brass lantern between them flickers without flame. Sol waits, patient as stone.`,
          choices:[
            {key:'promise', label:'“If the lamps go dark, I’ll relight them myself.”',
              reply:`Sol’s weathered face creases. “That is a heavier promise than you know. Good. Heavy promises are the only ones that keep.”\n\nHe presses the cold lantern into Ultima’s hands for a moment, just long enough to feel its weight, then sets it back on the stump.`},
            {key:'ask', label:'“Teach me what a lamp needs.”',
              reply:`“Witness,” Sol says. “And consent. A lamp cannot be forced alight any more than a person can. You ask, you listen, and you stay until it catches. You already know how to do that, Ultima. You just do not call it lighting lamps yet.”`},
            {key:'doubt', label:'“What if I fail?”',
              reply:`Sol studies him. “Then someone will come after you with a wick and a steady hand. That is what an oath is for. Now go and make sure that person has less work to do.”`}
          ]},
        {speaker:'Sol', glyph:'♜', title:'The watch continues',
          text:`The path down the hill is the same as it was, but Ultima sees it differently now—three hidden points of darkness around an island that has not noticed it is holding its breath.`}
      ],
      end:{title:'The Lampkeeper’s Map', text:`Sol has named the three story-lamps and admitted he was once a Lamplighter. When the star cracks above Dark Ruins, the lamps must be relit.`},
      log:'Sol the Watchman revealed the three story-lamps guarding the Drowned Archive and explained that the seal is a covenant, not a wall.'
    },
    ringWhisper: {
      id:'ringWhisper', kicker:'DARK RUINS • THE MILLENNIUM RING', glyph:'◎', location:'Dark Ruins',
      title:'The Ring Remembers',
      objective:'Examine the Millennium Ring in the Dark Ruins after beating Arcana and decide who gets to see what the Thief’s Echo remembers.',
      unlockText:'Win the Shrine Invitational, hear Sol’s warning, and take the Millennium Ring from Arcana.',
      unlock:()=>!!state.story.keeperWarning && !!state.itemsEarned.ring,
      isDone:()=>!!state.story.ringWhisper,
      complete:()=>{ state.story.ringWhisper = true; },
      rewards:{coins:60},
      beats:[
        {speaker:'The Thief’s Echo', glyph:'◎', title:'A page in the dark',
          text:`The Millennium Ring hums as Ultima walks among the broken pillars of Dark Ruins. Arcana’s shadow still stains the stones, but the Ring’s laughter is brighter than that.\n\n“Arcana was paid,” the Echo says. “Paid to collect relics. Paid to keep the Ceremonial Duel from happening. And paid by a man who has been dead for a very long time.”\n\nIn the dust at Ultima’s feet, a page of vellum appears—brittle, sealed in wax. It bears one line of ancient script and a map: a stair beneath the ruins, a door with seven sockets, and the words THE DROWNED ARCHIVE KEEPS THE FIRST PROMISE.`},
        {speaker:'Ultima', glyph:'✵', title:'Who holds the page',
          text:`The page is real. Its wax seal is warm. The Ring watches with delight, offering no advice about what should happen next—only waiting to see what Ultima will be.\n\nYugi is not far away. The harbor friends are not far away. This page could be shared, copied, or kept.`,
          choices:[
            {key:'share', tone:'good', label:'GOOD • BRING THE PAGE TO YUGI', quote:'“Secrets like this get people hurt when they are kept alone.”',
              detail:'Permanent choice: trust Yugi and the harbor circle with the Ring’s revelation. +2 Reputation, +1 Morality.',
              reply:`Ultima wraps the page carefully and carries it straight back to the harbor. Yugi reads it twice, then holds it up to the light so everyone can see. “Then we plan together,” he says. “No one walks into the dark alone.”\n\nThe Thief’s Echo sighs in theatrical disappointment. “Trust. How terribly heroic. I suppose I can live with that.”`,
              permanent:true, majorKey:'Ring’s Revelation', apply:()=>{ state.reputation += 2; state.morality += 1; }},
            {key:'copy', tone:'neutral', label:'NEUTRAL • COPY IT FOR THE CIRCLE', quote:'“They need the map. I’ll keep the original safe.”',
              detail:'Permanent choice: share a careful copy while holding the original page. +1 Reputation and 50 duel coins saved from the expedition fund.',
              reply:`Ultima copies the script by lantern light and hands the copy to Yugi. “The route is yours. I’ll hold the original so nothing happens to it.”\n\nYugi studies the copy, then nods. “All right. Just don’t make a habit of carrying the whole burden alone.” The original page goes into Ultima’s journal; the harbor gets its map.`,
              permanent:true, majorKey:'Ring’s Revelation', apply:()=>{ state.reputation += 1; state.money += 50; }},
            {key:'hide', tone:'bad', label:'BAD • KEEP THE PAGE SECRET', quote:'“The fewer people know the door exists, the more valuable the key becomes.”',
              detail:'Permanent choice: conceal the Ring’s page for leverage. +130 duel coins from selling safe copies of the location, −2 Reputation, −1 Morality.',
              reply:`Ultima folds the page and says nothing. The Thief’s Echo clicks its tongue. “Now that is a secret with teeth.”\n\nLater, a fence at the docks pays generously for a few carefully untraceable details about the ruin’s stair. The coins are good. The look Yugi gives Ultima when the rumors reach him is not.`,
              permanent:true, majorKey:'Ring’s Revelation', apply:()=>{ state.reputation -= 2; state.morality -= 1; state.money += 130; }}
          ]},
        {speaker:'The Thief’s Echo', glyph:'◎', title:'What the Regent wants',
          text:`“Voss believes he is saving the island,” the Ring murmurs. “That is what makes him dangerous. He does not want to burn the harbor. He wants to own its story so completely that nothing can ever go wrong again. When you meet him, Ultima, remember: a cage can be built from good intentions.”`}
      ],
      end:{title:'The First Promise', text:`The Ring’s page shows a stair under Dark Ruins, a door with seven sockets, and the first line of the Starfall Covenant: THE DROWNED ARCHIVE KEEPS THE FIRST PROMISE.`},
      log:'The Millennium Ring revealed a hidden page pointing to the Drowned Archive and warning that Regent Voss believes a cage built from good intentions is mercy.'
    },
    estatePlan: {
      id:'estatePlan', kicker:'THE OLD ESTATE • AFTER THE RESCUE', glyph:'◉', location:'The Old Estate',
      title:'The Estate Plan',
      objective:'Return to the Old Estate with Yugi and Pegasus, hear what the rescued estate could become, and make a permanent decision about its future.',
      unlockText:'Rescue Yugi’s grandfather from Pegasus and hear the Ring’s revelation first.',
      unlock:()=>!!state.story.grandfatherRescued && !!state.story.ringWhisper,
      isDone:()=>!!state.story.estatePlan,
      complete:()=>{ state.story.estatePlan = true; },
      rewards:{coins:50},
      beats:[
        {speaker:'Pegasus Crawford', glyph:'◉', title:'A house with too many rooms',
          text:`The Old Estate feels different in daylight. The curtains are open. Pegasus sits at the long rosewood table without a deck in front of him, turning a porcelain cup by its handle.\n\n“I built this place to hold everything I was afraid to lose,” he says. “Then a friend of mine reminded me that a house is only worth the people who can walk through it. So. You rescued my guest, you hold my Eye, and you have proven sharper than my better instincts. What should become of it?”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'A door left open',
          text:`Yugi stands at the tall window, looking out toward the harbor. “Grandpa used to say a game shop is a place where kids learn how to lose without losing themselves. I think this estate could be something like that—if it belongs to more than one person.”\n\nPegasus smiles faintly. “A sanctuary, a school, a vault. Three very different futures. I will honor whichever one Ultima chooses, and I will bind the decision into the estate’s charter today.”`},
        {speaker:'Ultima', glyph:'✵', title:'The estate’s future',
          text:`The room waits. This is a permanent decision and will shape the epilogue of Ultima’s story and how the island remembers Pegasus’s house.`,
          choices:[
            {key:'sanctuary', tone:'good', label:'GOOD • SANCTUARY FOR THE DISPLACED', quote:'“Open it as a refuge for duelists and families who lost everything to the Hunters.”',
              detail:'Permanent choice: the estate becomes a sanctuary. +2 Reputation, +1 Morality, and Pegasus gives Ultima a Starlight Charm.',
              reply:`Pegasus bows his head. “A sanctuary. Yes. I think I can furnish a few bedrooms better than I furnished a throne room.”\n\nYugi’s face lights up. “I can ask Tea to help organize the welcome desk. Grandpa knows everyone who’s ever been cheated at a card table. This could actually work.” Pegasus presses a small Starlight Charm into Ultima’s hand as the charter is signed beside the window.`,
              permanent:true, majorKey:'Pegasus Estate', apply:()=>{ state.reputation += 2; state.morality += 1; state.inventory.gifts.charm = (state.inventory.gifts.charm || 0) + 1; }},
            {key:'academy', tone:'neutral', label:'NEUTRAL • A DUEL ACADEMY', quote:'“Turn it into a school where duelists learn the game and the ethics behind it.”',
              detail:'Permanent choice: the estate becomes an academy. +1 Reputation and 60 duel coins from the founding endowment.',
              reply:`Pegasus laughs, light and surprised. “A school. With rules I did not write. How novel.”\n\nYugi nods. “Students need a place to make mistakes safely. And teachers who will tell them when they are wrong.” The first scholarship is drafted before the tea goes cold. Pegasus sets a founding purse aside for Ultima’s part in opening the doors.`,
              permanent:true, majorKey:'Pegasus Estate', apply:()=>{ state.reputation += 1; state.money += 60; }},
            {key:'vault', tone:'bad', label:'BAD • ULTIMA’S PRIVATE VAULT', quote:'“Keep it closed. Keep it safe. Keep it under my seal alone.”',
              detail:'Permanent choice: the estate becomes Ultima’s private vault. +180 duel coins in estate valuables, −2 Reputation, −1 Morality.',
              reply:`Pegasus’s smile does not quite reach his eyes. “A vault. I have had one of those before. It was very quiet.”\n\nHe signs the charter without another word. On the way out, Ultima can take as many of the estate’s unclaimed valuables as he can carry, and the old portraits watch him do it. Satisfying, for a moment. The silence afterward is larger than the house.`,
              permanent:true, majorKey:'Pegasus Estate', apply:()=>{ state.reputation -= 2; state.morality -= 1; state.money += 180; }}
          ]},
        {speaker:'Pegasus Crawford', glyph:'◉', title:'A host, not a lord',
          text:`Pegasus rises and walks Ultima to the door himself. “Whatever the place becomes, it will not be built on secrets alone. You have my word—and I suspect you will hold me to it.”\n\nAt the gate, the roses have started to climb the iron again. Somewhere beyond them, a star is still waiting to fall.`}
      ],
      end:{title:'The Charter Is Signed', text:`The Old Estate’s future is now part of the permanent record. Pegasus has stepped down from being its lord, and the harbor has a new place to gather.`},
      log:'Ultima decided the future of Pegasus’s estate and signed its charter before Yugi and Pegasus.'
    },
    grandpaHome: {
      id:'grandpaHome', kicker:'CRESCENT HARBOR • THE GAME SHOP TABLE', glyph:'♟', location:'Harbor Square',
      title:'Grandpa’s Homecoming',
      objective:'Join Yugi and his grandfather at the harbor tables. Grandpa has a meal, a story, and a question for Ultima.',
      unlockText:'Settle the future of Pegasus’s estate first.',
      unlock:()=>!!state.story.estatePlan && !!state.story.grandfatherRescued,
      isDone:()=>!!state.story.grandpaHome,
      complete:()=>{ state.story.grandpaHome = true; },
      rewards:{coins:90, reputation:2, gift:'charm'},
      beats:[
        {speaker:'Solomon “Grandpa” Muto', glyph:'♟', title:'A card table and a hot meal',
          text:`The harbor tables have been pushed together and covered with a checkered cloth. Grandpa Muto is somehow already serving stew from a pot that should not fit on a card table, and he is doing it while shuffling a deck one-handed.\n\n“Sit, sit! You’re the one who went into that gilded peacock’s house for my grandson.” He fills a bowl before Ultima can argue. “Eat first. Heroes always forget to eat.”`},
        {speaker:'Solomon “Grandpa” Muto', glyph:'♟', title:'What the cards are for',
          text:`“I’ve dueled a long time,” Grandpa says, lowering himself onto a bench. “Long enough to know cards don’t make a duelist. What you do when the last card in your hand is not enough—that’s the real game.”\n\nHe taps the table beside Ultima’s bowl. “Yugi tells me you’ve got the whole harbor watching you now. That’s a heavy thing. Don’t let it turn you into a statue. A duelist who is afraid of losing the crowd stops playing the game they love.”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'Small ordinary things',
          text:`Yugi sits across from Ultima, and for a moment he is just a grandson at a table with his grandfather. “Before all this, I used to come home from school and Grandpa would be in the back room rebuilding a deck he’d already rebuilt a hundred times. I used to think it was boring.”\n\nHe smiles. “It wasn’t boring. It was safe. That’s what I want to keep making. Not just winning duels—coming back to a table like this.”`},
        {speaker:'Ultima', glyph:'✵', title:'What Ultima carries home',
          text:`Grandpa slides a small Starlight Charm across the cloth along with a small stack of duel coins from the rescued game-shop till. “For the road,” he says. “Now tell me: what are you planning to do with all that power you’re collecting?”`,
          choices:[
            {key:'table', label:'“Build a table where more people can sit.”',
              reply:`Grandpa’s eyes crinkle. “Good answer. A bigger table, not a bigger throne. Come back when you’re hungry.”`},
            {key:'truth', label:'“Keep the promises I made, even when it’s hard.”',
              reply:`“That’s the only kind worth making,” Grandpa says. “They’ll be heavy. That’s how you know they’re real.”`},
            {key:'future', label:'“Make sure the next generation has less to fear.”',
              reply:`Yugi looks up at that. “Then we should start by making this table a little bigger right now.” Grandpa is already pulling up another chair.`}
          ]},
        {speaker:'Solomon “Grandpa” Muto', glyph:'♟', title:'After the bowls are empty',
          text:`The lanterns come on. Grandpa packs away the dishes and refuses every offer of help. Yugi walks Ultima back toward the square, lighter than he has looked in days.\n\n“Whatever’s coming next,” Yugi says, “we’ve got a place to come back to. That’s worth something.”`}
      ],
      end:{title:'A Place at the Table', text:`Grandpa is home, the harbor is fed, and a Starlight Charm and 90 duel coins have been pressed into Ultima’s keeping. The game shop is open again.`},
      log:'Grandpa Muto came home to the harbor, shared a meal with Yugi and Ultima, and reminded them that the point of the game is having a table to return to.'
    },
    sevenRelics: {
      id:'sevenRelics', kicker:'CRESCENT HARBOR • ALL SEVEN RELICS', glyph:'✵', location:'Harbor Square',
      title:'Seven Relics, One Table',
      objective:'Lay all seven Millennium Items on the harbor table with Yugi and prepare for the Ceremonial Duel.',
      unlockText:'Win the Champions Circuit, hold all seven Millennium Items at once, and finish Grandpa’s Homecoming.',
      unlock:()=>relicCount() === 7 && !!state.story.grandpaHome,
      isDone:()=>!!state.story.sevenRelics,
      complete:()=>{ state.story.sevenRelics = true; },
      rewards:{coins:110, reputation:1},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'Seven lights on one cloth',
          text:`The harbor square is quiet. Yugi spreads a dark cloth across a stone table and, one by one, the seven Millennium Items are laid upon it.\n\nThe Puzzle. The Eye. The Rod. The Ring. The Scale. The Key. The Tauk. For a moment they are only old gold in the lantern light. Then the symbols begin to glow, softly, like windows in a distant house.`},
        {speaker:'The Seven Voices', glyph:'✦', title:'What the relics remember',
          text:`“A friend asked for help, and you answered,” says the Nameless Pharaoh from the Puzzle.\n\n“I see a heart that keeps choosing to stay open,” says the Watching Eye.\n\n“You never let me give you orders,” says the Serpent’s Will, almost fondly. “Good.”\n\n“You took my ring from a thief and did not gloat,” laughs the Thief’s Echo. “I am still impressed.”\n\n“You have carried victory and doubt without letting either become a tyrant,” says the Justiciar.\n\n“You knocked on doors that were closed and waited to be invited,” says the Gatekeeper.\n\n“I have kept the margins clear for you,” says the Silent Scribe. “This page is yours.”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'What the duel is for',
          text:`Yugi looks across the glowing table. “Tomorrow—or whenever you’re ready—I want to duel you with everything I have. Not as enemies. Not as a test you can fail. As friends who trust each other enough to go all out.”\n\nHe smiles. “The others will be watching. Tea will probably cry. Joey will definitely yell. So tell me—what are you bringing to the table?”`},
        {speaker:'Ultima', glyph:'✵', title:'How Ultima enters the Ceremonial Duel',
          text:`The seven relics listen. So does Yugi.`,
          choices:[
            {key:'friendship', label:'“I’m bringing the friend who stayed.”',
              reply:`Yugi’s grin is bright enough to rival the relics. “Then we’re both bringing our best. That’s the duel I want.”`},
            {key:'challenge', label:'“I’m bringing everything I’ve learned. Don’t hold back.”',
              reply:`“I wouldn’t dream of it,” Yugi says, and there is a competitive spark in his eye that the Pharaoh himself would recognize.`},
            {key:'future', label:'“I’m bringing a future that doesn’t end when the duel does.”',
              reply:`“That’s the best thing to bring,” Yugi says softly. “Win or lose, we’re still here afterward. Still friends.”`}
          ]},
        {speaker:'Yugi Muto', glyph:'♟', title:'The table is set',
          text:`Yugi lifts the Puzzle and holds it out. Ultima takes it. For a heartbeat they are both holding the same golden chain.\n\n“Whenever you’re ready,” Yugi says. “The Ceremonial Duel is waiting.”`}
      ],
      end:{title:'Seven Lights Ready', text:`All seven Millennium Items have answered. The Ceremonial Duel is now open from Yugi’s harbor-square table—and when it ends, an even longer road begins.`},
      log:'Ultima and Yugi laid the seven Millennium Items on the harbor table and prepared for the Ceremonial Duel.'
    },
    afterCeremony: {
      id:'afterCeremony', kicker:'CRESCENT HARBOR • AFTER THE CEREMONIAL DUEL', glyph:'✵', location:'Crescent Harbor',
      title:'After the Ceremony',
      objective:'Walk back to the harbor square with Yugi after the Ceremonial Duel. Something is stirring above Dark Ruins.',
      unlockText:'Complete the Ceremonial Duel with all seven relics and Yugi’s table scene first.',
      unlock:()=>!!state.story.ceremonialDone && !!state.story.sevenRelics,
      isDone:()=>!!state.story.afterCeremony,
      complete:()=>{ state.story.afterCeremony = true; },
      rewards:{coins:110, reputation:1},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'The quiet after the last card',
          text:`The harbor is still golden. Yugi walks beside Ultima with his hands in his pockets, the Puzzle steady against his chest. Behind them, scattered friends are collecting cups and reliving every turn of the duel in loud, overlapping voices.\n\n“I always wondered what this part would feel like,” Yugi says. “The part after the big game. It’s strange. I’m not empty. I’m just… full, and quiet.”`},
        {speaker:'The Nameless Pharaoh', glyph:'△', title:'A door in the sky',
          text:`Light gathers briefly around the Puzzle, and the Pharaoh’s voice joins them—calm, ancient, and gentle.\n\n“You fought well, both of you. A ceremony is not a finish line. It is a way of remembering why the journey was worth taking.”\n\nA wind moves across the harbor, carrying the smell of rain and hot stone. High above the Dark Ruins, a single star seems to slip sideways, then split into a thin bright line.`},
        {speaker:'Téa Gardner', glyph:'✧', title:'The star over the ruins',
          text:`“Ultima!” Tea points across the water. “Is that supposed to happen?”\n\nAbove the broken pillars, the sky has opened along a seam no wider than a thread. Light pours through it in a straight silver line, touching the ruins, then the water, then the harbor square where they stand.\n\nThe glow at Ultima’s belt answers. One by one, the seven relics at the table begin to hum.`},
        {speaker:'Ultima', glyph:'✵', title:'What comes after the ending',
          text:`Yugi looks from the sky to Ultima. “I think our next chapter just started without asking.”`,
          choices:[
            {key:'together', label:'“Then we walk into it together.”',
              reply:`“Together,” Yugi says. “Same as before. Same as always.”`},
            {key:'ready', label:'“I’ve been ready since the harbor.”',
              reply:`Yugi laughs. “I believe you. Let’s make sure the harbor is ready too.”`},
            {key:'careful', label:'“Carefully. We don’t know what’s on the other side.”',
              reply:`“That’s why we look before we leap,” Yugi says. “And why we bring friends.”`}
          ]},
        {speaker:'Yugi Muto', glyph:'♟', title:'One more road',
          text:`The seam in the sky closes slowly, leaving a silver afterimage on the water. But the hum of the relics does not fade.\n\nThe harbor has not been saved once and for all. It has only been given another morning. And somewhere beneath the Dark Ruins, something old has finished counting to seven.`}
      ],
      end:{title:'A New Chapter Opens', text:`The Ceremonial Duel is complete, and a star has split the sky above Dark Ruins. The road to the Drowned Archive—and the Starfall Covenant—is beginning.`},
      log:'After the Ceremonial Duel, a silver seam opened in the sky above Dark Ruins and all seven relics began to hum.'
    },
    starfallBegins: {
      id:'starfallBegins', kicker:'DARK RUINS • THE STARFALL', glyph:'✷', location:'Dark Ruins',
      title:'Starfall Begins',
      objective:'Go to Dark Ruins where the sky split open. Meet the Lamplighter and learn why the ancient seal has begun to wake.',
      unlockText:'Finish After the Ceremony first.',
      unlock:()=>!!state.story.afterCeremony,
      isDone:()=>!!state.story.starfallBegins,
      complete:()=>{ state.story.starfallBegins = true; },
      rewards:{coins:100, reputation:1},
      beats:[
        {speaker:'Dark Ruins', glyph:'✦', title:'A crack of silver light',
          text:`A thin line of silver light stands in the air above the broken pillars of Dark Ruins, not falling, not rising—simply present, like a sentence waiting to be finished.\n\nThe air hums against the seven relics. Dust slides upward from the stones in lazy spirals. At the center of the ruins, a stair that was never there before spirals down into blue-dark.\n\nSomeone is sitting on the top step, polishing a brass lamp that gives no flame.`},
        {speaker:'Orin Vale, the Lamplighter', glyph:'✦', title:'The man on the stair',
          text:`He is older than the stones around him, with a patched coat and soot on his fingers. “Easy,” he says, without looking up. “The stair won’t bite. The thing under it might.”\n\nHe stands, tucks the cloth into his pocket, and offers a hand rough with old burns. “Orin Vale. Lamplighter. I keep the lamps your friend Sol used to tend. Or I did, until they started going out.”`},
        {speaker:'Orin Vale', glyph:'✦', title:'The sleeping Regent',
          text:`Orin rests the unlit lamp against his hip. “Seven relics answered, and a Ceremonial Duel rang the old bell. That woke the Drowned Archive, and waking the Archive woke him.”\n\n“Regent Voss,” he says the name like a bad tooth. “He ruled these islands once. Not cruelly, understand. Orderly. Every promise filed. Every risk measured. Every person safe in a box. He tried to bind the whole island into one story that could never surprise him again.”\n\nHe looks down the stair. “The Lamplighters shut him in with the first covenant. Three lamps keep him dreaming. All three are dark now.”`},
        {speaker:'Ultima', glyph:'✵', title:'The first step down',
          text:`The silver thread in the sky pulses once, as if a heartbeat had moved behind it. Orin slips the unlit lamp into his coat and gestures toward the stair.\n\n“I can’t relight the lamps alone. I can’t even make the Archive listen alone. But you’ve got a way of walking into stories and coming out with people still free.” He smiles, tired and real. “Shall we see what the old Regent has been keeping?”`}
      ],
      end:{title:'The Lamplighter’s Welcome', text:`Orin Vale has explained the Drowned Archive, Regent Voss, and the three lamps that keep the Regent dreaming. The Archive is open below Dark Ruins.`},
      log:'At Dark Ruins, Orin Vale the Lamplighter revealed that the Ceremonial Duel woke Regent Voss and the Drowned Archive, and that all three story-lamps have gone dark.'
    },
    archiveFound: {
      id:'archiveFound', kicker:'THE DROWNED ARCHIVE • BELOW DARK RUINS', glyph:'☽', location:'The Drowned Archive',
      title:'The Drowned Archive',
      objective:'Descend the silver stair with Orin, find the Archive’s memory-keeper, and win the Tidebound Echo’s duel to claim the Tidebound Oracle card.',
      unlockText:'Meet Orin Vale at Dark Ruins during Starfall Begins.',
      unlock:()=>!!state.story.starfallBegins,
      isDone:()=>!!state.story.archiveFound,
      complete:()=>{ state.story.archiveFound = true; },
      rewards:{coins:180, reputation:1, card:39},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'Below the tide line',
          text:`The stair takes a long time to descend. Water beads on the stone walls, then flows upward in thin silver ribbons, defying the sea somewhere far above.\n\n“The Archive isn’t a place for books,” Orin says. “It’s a place for promises. Every oath spoken over this island leaves a little tide-mark here. The first one is at the bottom.”\n\nAt the foot of the stair, a vast drowned hall opens before them. Towering shelves hold glowing vials of memories, each one a harbor promise, a handshake, a duel fought on a morning nobody else remembers.`},
        {speaker:'The Tidebound Oracle', glyph:'☽', title:'The keeper of remembered things',
          text:`A figure unfolds from the still water at the center of the hall. She is tall and blue-lit, her robe made of slow currents, her eyes reflecting every lantern that ever shone on Starfall.\n\n“I remember you,” the Oracle says. “Not the you standing here. The you who has not happened yet.”\n\nOrin lowers his lamp. “She’s the Archive’s memory. She doesn’t open the way to Voss for anyone who hasn’t proven they can carry what they find here.”`},
        {speaker:'The Tidebound Oracle', glyph:'☽', title:'A question in the shape of a duel',
          text:`The water around the Oracle rises and forms a second figure—a reflection of Ultima’s own determination, a duelist shaped from every choice that brought him here. It lifts a deck of blue-lit cards.\n\n“Not a test of strength,” the Oracle says. “A question. Can you meet your own story without flinching? Defeat the Echo, and the Archive will remember you as its guest, not its prisoner.”`},
        {speaker:'Ultima', glyph:'✵', title:'The Echo waits',
          text:`The Tidebound Echo shuffles its cards. Orin steps back, already holding his lamp high to light the field.\n\n“Whenever you’re ready,” the Oracle says. “The Archive has all the time there is—but I suspect you do not.”`}
      ],
      duel:{name:'The Tidebound Echo', title:'Echo of Ultima’s Resolve', theme:'tide', passive:{name:'Tide Memory', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}},
      end:{title:'The Archive Remembers You', text:`The Tidebound Echo folds back into calm water. The Oracle places a card in Ultima’s hand—the Tidebound Oracle—and marks him as a guest of the Drowned Archive. Behind her, a sealed passage leads deeper toward Regent Voss’s court, but the dark lamps along it must be relit first.`},
      log:'Ultima entered the Drowned Archive, met the Tidebound Oracle, and defeated the Tidebound Echo to become an acknowledged guest of the Archive.'
    },
    lamplighterMet: {
      id:'lamplighterMet', kicker:'THE DROWNED ARCHIVE • ORIN’S CHARGE', glyph:'✦', location:'The Drowned Archive',
      title:'The Lamplighter’s Charge',
      objective:'Hear Orin Vale’s plan for relighting the three lamps and open the road to Regent Voss’s court.',
      unlockText:'Become a guest of the Drowned Archive during The Drowned Archive.',
      unlock:()=>!!state.story.archiveFound,
      isDone:()=>!!state.story.lamplighterMet,
      complete:()=>{ state.story.lamplighterMet = true; },
      rewards:{coins:90, reputation:1},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'Three wicks, three witnesses',
          text:`Orin kneels beside the sealed passage and holds his lamp against the first of three dark brackets. Nothing happens. “Figured. Voss has drowned the wicks in forgetfulness. We have to go back up and relight them where the harbor can see.”\n\nHe counts on soot-stained fingers. “The Harbor Beacon out on the Moonlit Pier. The Archive Gate right here beneath the ruins. The Star Shrine lamp up on Shrine Heights. One lamp wakes the next. Light all three and this passage opens for good.”`},
        {speaker:'Orin Vale', glyph:'✦', title:'How a lamp wakes',
          text:`“A lamp can’t be forced,” Orin says. “Each one has a guardian—a promise somebody broke, or a fear somebody left behind. You don’t beat the lamp into burning. You face what guards it, and you give it a better answer than the one that went dark.”\n\nHe stands and brushes dust from his knees. “Also, I should warn you: Voss will hear every lamp you light. He is very patient and very old, and he will try to make you believe that being safe matters more than being free.”`},
        {speaker:'Ultima', glyph:'✵', title:'What Ultima promises the Lamplighter',
          text:`Orin looks at the seven relics at Ultima’s side, then at his face. “I’ve watched a lot of people walk down here thinking they were the main character of somebody else’s story. You’re not one of those. So what do you say we do with the light?”`,
          choices:[
            {key:'all', label:'“Light every lamp and open the archive to the living.”',
              reply:`Orin grins. “That’s the first answer I’ve liked in a hundred years.”`},
            {key:'together', label:'“We do it together, one lamp at a time.”',
              reply:`“Good,” Orin says. “I’m too old to carry the whole harbor alone, and you’re too young to make it a habit.”`},
            {key:'learn', label:'“Teach me what each lamp remembers.”',
              reply:`“Now that’s a Lamplighter’s question,” Orin says, and there is real warmth in his voice.`}
          ]},
        {speaker:'Orin Vale', glyph:'✦', title:'Back to the light',
          text:`Orin shoulders his coat. “The Harbor Beacon first. It is the oldest of the three, and the Unlit Tide has been sitting below it since the last storm. I’ll meet you there.”\n\nHe turns back at the top of the silver stair. “And Ultima—when Voss starts talking, he will sound reasonable. That’s how you know it’s him.”`}
      ],
      end:{title:'The Charge Accepted', text:`Orin Vale has named the three lamps and their guardians. Relight the Harbor Beacon, the Archive Gate, and the Star Shrine lamp to open Regent Voss’s court.`},
      log:'Orin Vale explained the three lamps: the Harbor Beacon, the Archive Gate, and the Star Shrine. Ultima promised to relight them one at a time.'
    },
    lamp1: {
      id:'lamp1', kicker:'MOONLIT PIER • THE HARBOR BEACON', glyph:'✦', location:'Moonlit Pier',
      title:'The First Lamp',
      objective:'Relight the Harbor Beacon at Moonlit Pier. Defeat the Unlit Tide to remind the lamp what it is meant to witness.',
      unlockText:'Finish The Lamplighter’s Charge with Orin Vale.',
      unlock:()=>!!state.story.lamplighterMet,
      isDone:()=>(state.story.lampsLit || 0) >= 1,
      complete:()=>{ state.story.lampsLit = Math.max(1, state.story.lampsLit || 0); },
      rewards:{coins:140, reputation:1},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'A lantern drowned in salt',
          text:`The Harbor Beacon rises from the end of Moonlit Pier, its glass black with old storm-salt. Orin stands beneath it, his coat snapping in the wind.\n\n“This was the first lamp ever lit on Starfall,” he says. “A fisherman promised the sea he would come home, and the harbor lit this lamp so he could find the way. When the promise was forgotten, the Unlit Tide moved in.”\n\nThe water below the pier swells. A figure of dark seawater and drowned lantern-light rises to the boards, dripping silence.`},
        {speaker:'The Unlit Tide', glyph:'≈', title:'The promise that lost its way',
          text:`“No one comes back,” the Tide says in a hundred overlapping whispers. “The sea keeps what it takes. Promises are only words floating on water.”\n\nOrin lifts his lamp. “Don’t try to argue it out of its grief, Ultima. Show it a different answer. Duel it—and mean every card you play.”`},
        {speaker:'Ultima', glyph:'✵', title:'The first wick',
          text:`Ultima steps onto the wet boards. The seven relics at his side catch the moon. The Unlit Tide raises a deck made of reflections.\n\n“Then let’s give the harbor something to remember.”`}
      ],
      duel:{name:'The Unlit Tide', title:'Guardian of the Harbor Beacon', theme:'tide', passive:{name:'Drowned Current', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}},
      end:{title:'The Harbor Beacon Burns', text:`The Unlit Tide breaks into silver spray, and a warm gold flame catches in the black beacon glass. For a breath, every ship in the harbor seems to turn toward the light. Orin laughs out loud. “One down! The Archive Gate is next.” The flame settles into the lamp, steady and alive.`},
      log:'Ultima defeated the Unlit Tide and relit the Harbor Beacon at Moonlit Pier.'
    },
    lamp2: {
      id:'lamp2', kicker:'DARK RUINS • THE ARCHIVE GATE', glyph:'✦', location:'Dark Ruins',
      title:'The Second Lamp',
      objective:'Relight the lamp at the Archive Gate beneath Dark Ruins. Face the Keeper of Embers and give the old watchman a reason to let the fire live.',
      unlockText:'Relight the Harbor Beacon first.',
      unlock:()=>!!state.story.lamplighterMet && (state.story.lampsLit || 0) >= 1,
      isDone:()=>(state.story.lampsLit || 0) >= 2,
      complete:()=>{ state.story.lampsLit = Math.max(2, state.story.lampsLit || 0); },
      rewards:{coins:150, reputation:1},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'The lamp that remembers failure',
          text:`The stair down to the Archive Gate is shorter now, as if the ruins are learning the way. A stone lamp stands beside the sealed door, cold as a closed eye.\n\nA broad, stooped figure tends its wick with fingers of banked coal. He does not look up when Ultima approaches.\n\n“Another Lamplighter,” the figure rasps. “Another one who thinks a single bright night can make up for all the dark ones.”`},
        {speaker:'The Keeper of Embers', glyph:'♨', title:'A watchman who stopped believing',
          text:`“I kept this gate for three hundred years,” the Keeper says. “I watched promises break one by one. I decided the kindest thing was to let the fire go out, so no one would expect it to save them.”\n\nOrin’s jaw tightens. “He was a good keeper once. Voss didn’t corrupt him with power. He wore him down with disappointment.”\n\nThe Keeper finally looks at Ultima. “Prove me wrong, if you can. Or leave me in peace.”`},
        {speaker:'Ultima', glyph:'✵', title:'An answer for the embers',
          text:`The cold lamp waits. Ultima can feel the Keeper’s exhaustion like a weight in the room—and beneath it, faint as a spark, the old wish to be useful again.`,
          choices:[
            {key:'hope', label:'“A light does not have to last forever to be worth lighting.”',
              reply:`The Keeper’s coal-dark fingers twitch. “That is not how I remember it.” He rises. “Show me, then.”`},
            {key:'choose', label:'“You don’t have to guard the gate alone anymore.”',
              reply:`“Alone,” the Keeper repeats. The word sounds foreign. “I… had not considered that.” He lifts his deck. “Very well. Let us see if you can carry a watch.”`},
            {key:'truth', label:'“I can’t promise no one will ever be disappointed again.”',
              reply:`The Keeper nods slowly. “No. You are honest at least. That is better than a bright lie.” He rises to face Ultima.`}
          ]}
      ],
      duel:{name:'The Keeper of Embers', title:'Watchman of the Archive Gate', theme:'dragon', passive:{name:'Ember Guard', type:'atk', value:150, desc:'All monsters gain +150 ATK.'}},
      end:{title:'The Archive Gate Burns', text:`The Keeper of Embers sets down his coal-dark deck and bows his head. A small orange flame catches in the Archive Gate lamp. He stares at it as if seeing the sun after a long winter. “Go on,” he says quietly. “I will keep the watch tonight. All you need to do is ask.” The sealed door behind him shifts with a sound like a held breath released.`},
      log:'Ultima faced the Keeper of Embers and relit the lamp at the Archive Gate. The old watchman agreed to share the watch instead of carrying it alone.'
    },
    lamp3: {
      id:'lamp3', kicker:'SHRINE HEIGHTS • THE STAR SHRINE LAMP', glyph:'✦', location:'Shrine Heights',
      title:'The Third Lamp',
      objective:'Relight the Star Shrine lamp at Shrine Heights. Face the Hollow Choir and teach the last dark lamp to sing with its own voice.',
      unlockText:'Relight the Harbor Beacon and the Archive Gate first.',
      unlock:()=>!!state.story.lamplighterMet && (state.story.lampsLit || 0) >= 2,
      isDone:()=>(state.story.lampsLit || 0) >= 3,
      complete:()=>{ state.story.lampsLit = Math.max(3, state.story.lampsLit || 0); },
      rewards:{coins:170, reputation:1, card:40},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'The last dark window',
          text:`The Star Shrine lamp stands at the highest point of the island, where the path from the estate meets the old stone arch. Its glass is clear, but the wick inside is wound with seven iron threads.\n\n“Voss made this one himself,” Orin says. “He didn’t put a monster here. He put a chorus.”\n\nAir moves through the empty shrine—one voice, then three, then a choir all speaking the same careful words.`},
        {speaker:'The Hollow Choir', glyph:'♬', title:'Every voice made safe',
          text:`“No one has to choose,” the Choir sings. “We will choose for you. No one has to lose. We will take the risk away. No one has to be alone. We will decide who you love, what you fear, when you rest. Give us your voice, Ultima, and you will never make a mistake again.”\n\nOrin lifts his lamp, but the flame gutters. “They’re not lying about the offer. That’s what makes them frightening.”`},
        {speaker:'Ultima', glyph:'✵', title:'Seven threads, one wick',
          text:`The iron threads tighten around the wick. Ultima steps beneath the arch, and the seven relics at his side begin to glow.\n\n“A mistake is not the same as a cage,” he says. The Hollow Choir goes silent. Then, together, they raise their decks.`}
      ],
      duel:{name:'The Hollow Choir', title:'Voices of the Star Shrine Lamp', theme:'wind', passive:{name:'Choir of Echoes', type:'lp', value:500, desc:'Starts with +500 LP.'}},
      end:{title:'Every Lamp Is Burning', text:`The seven iron threads snap one by one. The Choir splits into seven separate voices, startled at having their own thoughts again, then fades into a warm rising hum. The Star Shrine lamp blooms with silver-gold fire. A card crystallizes in Ultima’s hand—the Harbor Sentinel—and out across the island, three distant lights answer. Orin grips Ultima’s shoulder. “All three. The Archive Gate is open. Voss is waiting.”`},
      log:'Ultima defeated the Hollow Choir and relit the Star Shrine lamp. All three lamps now burn, opening the road to Regent Voss’s court.'
    },
    regentConfronted: {
      id:'regentConfronted', kicker:'THE DROWNED ARCHIVE • THE REGENT’S COURT', glyph:'♛', location:'The Regent’s Court',
      title:'The Regent’s Court',
      objective:'Enter the opened passage beneath the Archive and confront Regent Voss. Defeat his Crown deck to break his hold on the Drowned Archive.',
      unlockText:'Relight all three lamps: Harbor Beacon, Archive Gate, and Star Shrine.',
      unlock:()=>!!state.story.lamplighterMet && (state.story.lampsLit || 0) >= 3,
      isDone:()=>!!state.story.regentConfronted,
      complete:()=>{ state.story.regentConfronted = true; },
      rewards:{coins:280, reputation:2},
      beats:[
        {speaker:'Regent Voss', glyph:'♛', title:'A reasonable man in a drowned court',
          text:`The passage opens into a round court floored with black water. At its center waits a tall man in a regent’s chain, his face kind, his hands folded, his eyes the gray of a harbor before a storm.\n\n“Ultima,” he says, as though welcoming a neighbor. “I have watched every choice you made. You have a rare gift for making people believe the next morning will be better. I used to have that gift too.”\n\nOrin stops at the edge of the water. “Don’t let him make you hate him. That’s another cage.”`},
        {speaker:'Regent Voss', glyph:'♛', title:'The world he wanted',
          text:`“I did not build the Archive to rule,” Voss says. “I built it so no family would ever wake to a Rare Hunter at the door. Every danger answered in advance. Every duel fair. Every oath kept because the choice to break it had been gently removed.”\n\nHe gestures at the water. “You carry seven relics that can open anything. I am offering you the only thing that will keep them from becoming a tyrant’s tools: a covenant that never changes, written by someone who cares enough to enforce it.”`},
        {speaker:'Ultima', glyph:'✵', title:'The answer to a perfect cage',
          text:`Voss’s court waits, patient as a held breath. Above them, the three lamps cast gold, orange, and silver light down through the water.`,
          choices:[
            {key:'free', label:'“A promise that removes the choice to break it is just a lock.”',
              reply:`For the first time, something flickers across Voss’s face—not anger. Grief. “I know,” he says quietly. “I have known for a very long time. Knowing was not enough to make me stop.”`},
            {key:'people', label:'“The harbor is safer because people choose each other, not because someone chooses for them.”',
              reply:`“A beautiful thought,” Voss says. “And fragile. Fragile things require constant tending.” He unfolds his hands. “So be it. Let us see which story holds.”`},
            {key:'duty', label:'“You were supposed to keep them safe, not keep them small.”',
              reply:`Voss’s jaw tightens. “Small things survive,” he says. “But I see you will not be persuaded by survival alone. Then we will settle this the old way.”`}
          ]},
        {speaker:'Regent Voss', glyph:'♛', title:'The crown laid on the water',
          text:`Voss lifts a deck from the black water. Every card is white at the edges, as if new and old at once. The Regent’s chain around his neck glows with the same light as the sealed court.\n\n“One duel,” he says. “Your freedom against my order. No tricks. No pets. No shadow. Only the game we both love, played to its end.”\n\nOrin lifts his lantern. The water stills. The court becomes a duel field.`}
      ],
      duel:{name:'Regent Voss', title:'The Hollow Regent', theme:'crown', passive:{name:'Crown Aura', type:'lp', value:500, desc:'+500 LP and +100 ATK.'}},
      end:{title:'The Regent Bows', text:`The last white-edged card falls. Regent Voss looks at his empty field for a long moment, then laughs—quiet, surprised, almost young.\n\n“You broke my order with a game,” he says. “Of course you did. That is what the first Lamplighters did too.” He rests his crown on the black water, where it sinks without a ripple. “The covenant is yours to renew, Ultima. Choose better than I did.”\n\nOrin lets out a breath he has been holding for a hundred years. “The heart of the Archive is open.”`},
      log:'Ultima defeated Regent Voss in the Regent’s Court. Voss surrendered his crown and left the renewal of the Starfall Covenant in Ultima’s hands.'
    },
    covenantDone: {
      id:'covenantDone', kicker:'THE HEART OF THE DROWNED ARCHIVE • THE FIRST PROMISE', glyph:'✶', location:'The Heart of the Archive',
      title:'The Starfall Covenant',
      objective:'Enter the heart of the Archive, read the first promise of Starfall, and decide how the Drowned Archive should be kept.',
      unlockText:'Defeat Regent Voss in the Regent’s Court first.',
      unlock:()=>!!state.story.regentConfronted,
      isDone:()=>!!state.story.covenantDone,
      complete:()=>{ state.story.covenantDone = true; },
      rewards:{coins:100, card:41},
      beats:[
        {speaker:'The First Promise', glyph:'✶', title:'What was written before the Regent',
          text:`Beyond the court, the Archive opens into a round chamber of still water and starlight. At its center hangs a single sheet of gold, turning slowly in the air.\n\nOrin reads the ancient line aloud: “NO SINGLE HAND HOLDS THE STAR. A LAMP IS NOT A CROWN. A PROMISE IS NOT A CHAIN. WHERE TWO OR MORE REMEMBER TOGETHER, THE DARK CANNOT OWN THE LIGHT.”\n\n“That’s the Starfall Covenant,” he says. “The Lamplighters wrote it as a promise, not a spell. The Archive will take its shape from whoever renews it.”`},
        {speaker:'Orin Vale', glyph:'✦', title:'Three ways to keep a promise',
          text:`“You could open the Archive to everyone,” Orin says. “Let people walk in and read their own promises. It would be messy. Some would misuse it. But no one would ever be small in the dark again.”\n\n“Or you could share the keeping. A council of lamps—Yugi, the estate, the shrine, the harbor—bound to answer to each other. Slower, but harder to corrupt.”\n\nHe glances at Ultima’s hands. “Or you could seal it under your own hand and decide who deserves to walk in. I’ve seen that look before. I’d be lying if I said I didn’t understand it.”`},
        {speaker:'The Seven Relics', glyph:'✦', title:'They do not answer for Ultima',
          text:`The relics at Ultima’s side stir—but they do not choose. The Puzzle waits. The Eye watches. The Ring quiets its laughter. The Scale rests level. The Key stays still. The Tauk leaves a blank margin. The Rod keeps its counsel.\n\nThis choice is Ultima’s alone. It is permanent, and the epilogue will remember it.`},
        {speaker:'Ultima', glyph:'✵', title:'Renew the Starfall Covenant',
          text:`The golden sheet turns toward Ultima and waits for a hand—or a word.`,
          choices:[
            {key:'open', tone:'good', label:'GOOD • OPEN THE ARCHIVE TO EVERY ISLANDER', quote:'“No single hand holds the star. Let everyone read their own promises.”',
              detail:'Permanent choice: the Archive becomes a shared inheritance. +3 Reputation, +2 Morality, and the Starfall Covenant card.',
              reply:`Ultima sets his palm against the golden sheet. “No single hand holds the star.”\n\nThe Archive blooms outward—not flooding the island, but opening like a thousand lit windows along the walls of the world. Every person on Starfall feels, for one breath, the shape of their own promises. Orin laughs until he has to sit down on the stairs. “Messy,” he says. “Beautiful. Exactly right.”`,
              permanent:true, majorKey:'Starfall Covenant', apply:()=>{ state.story.covenantChoice = 'open'; state.reputation += 3; state.morality += 2; }},
            {key:'shared', tone:'neutral', label:'NEUTRAL • SHARE STEWARDSHIP THROUGH A COUNCIL', quote:'“Let a council of keepers hold the keys—Yugi, the estate, the shrine, and the harbor.”',
              detail:'Permanent choice: the Archive is held in trust by many hands. +1 Reputation and 80 duel coins from the renewed Archive fund, plus the Starfall Covenant card.',
              reply:`Ultima sets his palm against the golden sheet. “No single hand holds the star. Let many hands hold it together.”\n\nThe Archive answers with a chord of seven separate bells. Orin nods slowly. “A council. Good. Argument is slower than certainty, but it leaves room for people to grow.” The new keepers will meet at the harbor table, and Ultima will have a seat—but not the only one.`,
              permanent:true, majorKey:'Starfall Covenant', apply:()=>{ state.story.covenantChoice = 'shared'; state.reputation += 1; state.money += 80; }},
            {key:'sealed', tone:'bad', label:'BAD • SEAL THE ARCHIVE UNDER ULTIMA ALONE', quote:'“I’ll hold the key. If the Archive opens again, it will be my decision.”',
              detail:'Permanent choice: the Archive is sealed under Ultima’s sole authority. +200 duel coins from the Archive vaults, −3 Reputation, −1 Morality, and the Starfall Covenant card.',
              reply:`Ultima sets his palm against the golden sheet. “No single hand holds the star,” he reads. Then, quietly: “Until I decide otherwise.”\n\nThe Archive folds inward with a sound like a door closing in a house where a party has just ended. Orin watches him take the master key. “I hoped you would choose differently,” he says, not unkindly. “I’ll still keep my lamp lit. Someone should be able to find the way back in.” The vaults open for Ultima, and the island’s heart beats a little quieter.`,
              permanent:true, majorKey:'Starfall Covenant', apply:()=>{ state.story.covenantChoice = 'sealed'; state.reputation -= 3; state.morality -= 1; state.money += 200; }}
          ]},
        {speaker:'Orin Vale', glyph:'✦', title:'The covenant renewed',
          text:`The golden sheet settles into Ultima’s hand as a card—the Starfall Covenant. The Drowned Archive will remember this moment as long as it remembers anything.\n\nOrin lifts his lantern toward the stair. “Come on. The harbor is waiting to hear what happened, and I have a pot of tea older than some of these stones.”`}
      ],
      end:{title:'The Starfall Covenant Renewed', text:`Ultima renewed the first promise of Starfall. The Starfall Covenant card is now part of the collection, and the Archive’s future has been permanently shaped. One last walk remains: the harbor, the people, and the next morning.`},
      log:'Ultima renewed the Starfall Covenant in the heart of the Drowned Archive.'
    },
    epilogueDone: {
      id:'epilogueDone', kicker:'STARFALL ISLES • THE NEXT MORNING', glyph:'✵', location:'Starfall Isles',
      title:'The Last Light',
      objective:'Return to the harbor and walk the island one more time. See what Ultima’s choices have made, and decide what the next road holds.',
      unlockText:'Renew the Starfall Covenant in the heart of the Archive first.',
      unlock:()=>!!state.story.covenantDone,
      isDone:()=>!!state.story.epilogueDone,
      complete:()=>{ state.story.epilogueDone = true; },
      rewards:{coins:500, reputation:2, gift:'charm'},
      beats:[
        {speaker:'Starfall Isles', glyph:'✵', title:'What the harbor remembers',
          text:()=>epilogueReflection(0)},
        {speaker:'The Seven Relics', glyph:'✦', title:'What the relics keep',
          text:()=>epilogueReflection(1)},
        {speaker:'The Cottage & the Table', glyph:'⌂', title:'What waits at home',
          text:()=>epilogueReflection(2)},
        {speaker:'Yugi Muto', glyph:'♟', title:'One more question before breakfast',
          text:`Yugi finds Ultima on the harbor rail the next morning. He is carrying two cups of Grandpa’s tea and looks like he has slept for the first time in weeks.\n\n“So,” he says, handing one over. “The Archive is settled. The lamps are lit. The harbor is still standing. What are you going to do with all these ordinary mornings?”`,
          choices:[
            {key:'harbor', label:'“Stay. Keep the lamps and the table full.”',
              reply:`Yugi grins. “Good. I was hoping you’d say that. There’s a new kid at the shop who needs someone to teach him how to lose gracefully.”`},
            {key:'road', label:'“See what’s beyond the next horizon—and come back.”',
              reply:`“Bring back stories,” Yugi says. “And cards. And maybe someone who knows how to make better tea than Grandpa. Actually, no one knows that.”`},
            {key:'teach', label:'“Help the next generation find their own game.”',
              reply:`“Then we’d better build more tables,” Yugi says. “I know a sanctuary, an academy, or an archive that might have room.” He laughs at his own joke.`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'The story goes on',
          text:()=>epilogueReflection(3)}
      ],
      end:{title:'The Last Light', text:`The harbor bells ring softly across the water. The story that began when Ultima answered a friend in need has become a home, a table, seven lamps, and a morning that belongs to no one but the people who wake into it. Starfall Isles remembers.`},
      log:'Ultima walked the harbor at the end of the long story, saw the shape of every choice, and chose what the next ordinary morning would hold.'
    },
    bookOfNames: {
      id:'bookOfNames', kicker:'CRESCENT HARBOR • THE MORNING AFTER THE COVENANT', glyph:'☽', location:'Harbor Square',
      title:'The Book of Unkept Promises',
      objective:'Meet Yugi and Orin beside the harbor square, where a salt-darkened ledger from the Drowned Archive has washed ashore.',
      unlockText:'Complete The Last Light first.',
      unlock:()=>!!state.story.epilogueDone,
      isDone:()=>!!state.story.bookOfNames,
      complete:()=>{ state.story.bookOfNames = true; },
      rewards:{coins:60, reputation:1},
      beats:[
        {speaker:'Orin Vale', glyph:'✦', title:'A ledger on the tide',
          text:()=>bookReflection(0)},
        {speaker:'Yugi Muto', glyph:'♟', title:'What a promise owes',
          text:`Yugi turns a page with two fingers, careful with the damp paper. Half the names are strangers; three make Ultima stop—a fisherman’s brother, a cartographer’s lost village, a watchman who signed only an initial.\n\n“The Archive remembers every promise,” Yugi says quietly. “Does it also remember every one that couldn’t be kept?”\n\nThe Puzzle warms against his chest, and the Pharaoh’s voice is softer than usual: “A promise unkept is still a wound. Remembering it can be mercy, or it can be a chain. That is what the next choice will decide.”`},
        {speaker:'Ultima', glyph:'✵', title:'How to open a book like this',
          text:`The harbor square is filling with ordinary noise—gulls, cart wheels, someone arguing good-naturedly over the price of cinnamon. The ledger lies open on the table, waiting for Ultima to choose how its names are first met.`,
          choices:[
            {key:'read', label:'“Read every name aloud in the square.”',
              reply:`Ultima reads until the gulls go quiet. By dusk, three people have claimed names they thought nobody remembered, and one old fisherman simply sits down and cries into his hands while his daughter holds his shoulder.`},
            {key:'carry', label:'“Carry it quietly to the Archive first.”',
              reply:`Yugi nods, relieved. “Nobody put on display before they’re ready.” Orin wraps the ledger in dry cloth. “Then we go where the water brought it from.”`},
            {key:'ask', label:'“Ask who wrote it before we decide.”',
              reply:`The ink warms under Ultima’s hand, and a voice answers from the margin: “One who kept the watch when everyone else slept, and wrote down what the dark took before it could be forgotten.”`}
          ]},
        {speaker:'The Ledger-Keeper', glyph:'☽', title:'Three names, three witnesses',
          text:`The voice in the margins is neither Voss nor an echo of a battle. It sounds like a librarian who has worked too long by a single lamp.\n\n“Three promises in this book have no witness left,” it says. “A boat that was promised home. A village whose name was erased from a map. A watchman who stayed at his post past the hour he was relieved. Bring me three witnesses, Ultima, and I will answer what a promise still owes.”\n\nBram’s name is written first, in salt-stiff ink. Ultima closes the ledger and starts toward Moonlit Pier.`}
      ],
      end:{title:'The Names Begin to Speak', text:`The Book of Unkept Promises is open on the harbor table, and three unfinished names have asked for witnesses. Bram’s unfinished cast is the first.`},
      log:'Ultima and Yugi received the Book of Unkept Promises from the tide and chose how to meet its names.'
    },
    witnessTide: {
      id:'witnessTide', kicker:'MOONLIT PIER • THE FIRST WITNESS', glyph:'≈', location:'Moonlit Pier',
      title:'Bram’s Unfinished Cast',
      objective:'Speak with Bram at Moonlit Pier, carry his brother’s unfinished promise to the Harbor Beacon, and answer the Drowned Witness.',
      unlockText:'Open the Book of Unkept Promises first.',
      unlock:()=>!!state.story.bookOfNames,
      isDone:()=>!!state.story.witnessTide,
      complete:()=>{ state.story.witnessTide = true; },
      rewards:{coins:90, gift:'charm'},
      beats:[
        {speaker:'Bram Tidewater', glyph:'⚓', title:'An oilskin in a drawer',
          text:`Bram is mending a line beside the pier when Ultima arrives. He sees the ledger under Ultima’s arm and stops working before he asks what it is.\n\nFrom his coat he pulls a folded oilskin, soft with salt. Inside is a namesake scratched into a boat tag: “ELOWEN TIDEWATER — HOME BY THE SECOND LAMP.”\n\n“My brother,” Bram says. “We said the second lamp would be lit when he came in. The second lamp never lit in those years. I kept checking the horizon anyway.” He gives a short, embarrassed laugh. “Twenty years of checking. Nobody asked me to stop.”`,
          choices:[
            {key:'carry', label:'“I’ll carry Elowen’s name to the beacon with you.”',
              reply:`Bram’s shoulders drop an inch. “I’d like that. I’ve carried it alone so long I forgot it was allowed to have two hands.”`},
            {key:'listen', label:'“Tell me about him first.”',
              reply:`Bram talks until the sun warms the planks—about a stubborn kid who could read a storm by the smell of the rope, and who always promised to come back for the second lamp. “He meant it,” Bram says. “That’s the part that never washed away.”`},
            {key:'answer', label:'“Let’s find out what the promise still asks of you.”',
              reply:`Bram looks toward the Harbor Beacon, its gold flame steady above the tide. “All right. Ask it. I’ll stand where you can see me.”`}
          ]},
        {speaker:'The Drowned Witness', glyph:'≈', title:'A figure in beacon light',
          text:`At the base of the Harbor Beacon, the lantern light bends the wrong way for a heartbeat and gathers into the shape of a young fisherman with water in his coat seams. He does not look angry. He looks tired of waiting.\n\n“A promise to come home is the heaviest kind,” he says. “Do you know how long a lamp can burn for someone who never sees it?”\n\nOrin arrives quietly behind Ultima. “This isn’t Voss,” he murmurs. “This is the hour the sea kept.”`,
          choices:[
            {key:'witness', label:'“I’ll carry your name where the harbor can see it.”',
              reply:`The figure studies Bram, then Ultima. “Then stand where the water can see you too. Witnesses are supposed to stay.”`},
            {key:'release', label:'“The sea kept him. Let the promise rest.”',
              reply:`“Rest is not the same as forgetting,” the echo says. “But it is a kinder word than debt. We will see which one you mean.”`},
            {key:'honest', label:'“I can’t bring him back. I can help end the waiting.”',
              reply:`The echo nods once, almost pleased. “Honesty. The sea respects that more than a plea.”`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'The current rises',
          text:`The figure lifts a deck of salt-thin cards. Behind him, the tide pulls back from the pier as if making room for a table.\n\n“I have carried my brother’s hope for twenty years,” says the Drowned Witness. “Give me one honest duel, Ultima. If you can stand in the current without letting go of the name, I will let Bram step out of it.”`}
      ],
      duel:{name:'The Drowned Witness', title:'Keeper of Elowen’s Promise', theme:'tide', passive:{name:'Unkept Current', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}},
      end:{title:'The First Name Returned', text:`The Drowned Witness folds back into silver spray and beacon light. Bram places Elowen’s oilskin in a niche beneath the lamp and rests his hand on it for a long moment. “For the first time in twenty years, I won’t check the horizon at dawn,” he says. “I’ll still come to the pier—just to say hello to the light.” The first witness is recorded.`},
      log:'Ultima stood with Bram at the Harbor Beacon, faced the Drowned Witness, and returned Elowen Tidewater’s name to the light.'
    },
    witnessInk: {
      id:'witnessInk', kicker:'LANTERN ROADS • THE SECOND WITNESS', glyph:'✧', location:'Harbor Archive',
      title:'Sienna’s Unfinished Map',
      objective:'Follow Sienna’s blank patch of map, confront the Ink That Forgot, and restore a name the Archive erased.',
      unlockText:'Return Bram’s unfinished cast first.',
      unlock:()=>!!state.story.witnessTide,
      isDone:()=>!!state.story.witnessInk,
      complete:()=>{ state.story.witnessInk = true; },
      rewards:{coins:100, reputation:1},
      beats:[
        {speaker:'Sienna Vale', glyph:'✧', title:'A village made of blank paper',
          text:`Sienna spreads a chart across the harbor table. At its center is a pale, rubbed-out space where a road should fork toward the hills. In the margin, in her mentor’s handwriting, is a single half-erased word: “MARROW...”\n\n“Marrowmere,” Sienna says. “My mentor mapped it before Voss’s long watch. He promised its people he’d bring them here, where the lamps were lit. Then the name disappeared from every chart in the estate, including mine.” She taps the blank spot. “I keep redrawing it. I thought I was missing the ink.”`,
          choices:[
            {key:'write', label:'“Draw the name back in with me.”',
              reply:`Sienna laughs softly, the first real laugh she has had all morning. “Then hold the pen steady. I’ve forgotten how to do it without shaking.”`},
            {key:'why', label:'“Why did you keep redrawing it?”',
              reply:`“Because erasing it felt like agreeing,” she says. “And I never agreed.”`},
            {key:'archive', label:'“Bring the blank page to the Archive.”',
              reply:`“If the Archive remembers the name,” Sienna says, “maybe I can stop being afraid of my own ink.”`}
          ]},
        {speaker:'The Ink That Forgot', glyph:'▤', title:'A mercy with no witness',
          text:`On the harbor table, the blank patch spreads—not across the paper, but across the memory of everyone leaning over it. For a moment even Yugi cannot recall the word.\n\nThen a voice like turning pages speaks from the stain: “A name written is a debt incurred. I erased it to save them from being counted, hunted, or traced back to the harbor. Was that not kindness?”\n\nTea sets down her cup with a firm click. “Saving someone by deleting them is still taking their choice away.”`,
          choices:[
            {key:'remember', label:'“Write the name down, even if it hurts.”',
              reply:`“Then let the ink stain,” the voice says. “A name remembered is a door left unlocked. That is what you are asking for.”`},
            {key:'ask', label:'“Ask what the villagers wanted.”',
              reply:`The stain stills. After a long beat: “They wanted a road, not a monument. They wanted to arrive.”`},
            {key:'share', label:'“Let the whole harbor write it together.”',
              reply:`Yugi takes the pen first, then Tea, then Sienna. “Many hands,” the voice murmurs. “Then no single hand can erase it again.”`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'Ink against oblivion',
          text:`The blank patch rises into a shape of folded paper and dark ink, a duelist made from every map that ever forgot a place.\n\n“I was made to protect what could not be defended,” it says. “Show me that remembering is braver than erasing, Ultima, and I will give the road back.”`}
      ],
      duel:{name:'The Ink That Forgot', title:'Guardian of the Erased Road', theme:'magic', passive:{name:'Fading Margins', type:'shield', value:1, desc:'Starts each duel with a damage shield.'}},
      end:{title:'Marrowmere Returns', text:`The ink folds back into a clean line on Sienna’s chart. She writes “Marrowmere” in careful letters, then draws a small, stubborn road in gold leading out of the blank space. “Not a mystery,” she says at last. “A place someone chose to leave, and someone else promised to remember.” The second witness is recorded.`},
      log:'Ultima helped Sienna restore the erased name of Marrowmere and answered the Ink That Forgot.'
    },
    witnessWatch: {
      id:'witnessWatch', kicker:'SHRINE HEIGHTS • THE THIRD WITNESS', glyph:'♜', location:'Shrine Heights',
      title:'The Watchman’s Last Name',
      objective:'Ask Sol about the watchman who came before him, meet the First Watchman at Shrine Heights, and give his name back to the lamp.',
      unlockText:'Restore Sienna’s unfinished map first.',
      unlock:()=>!!state.story.witnessInk,
      isDone:()=>!!state.story.witnessWatch,
      complete:()=>{ state.story.witnessWatch = true; },
      rewards:{coins:120, reputation:1},
      beats:[
        {speaker:'Sol', glyph:'♜', title:'The name under the lantern',
          text:`Sol pours two cups of tea beside the pines and holds one in both hands without drinking. “Every watch has a name it tries not to say,” he says. “Mine was Hallow.”\n\nHe nods toward the shrine hill. “He kept the lamp through the first forty years of Voss’s rule. When the harbor grew quiet and nobody came to relieve him, he decided the promise meant he could never stop. He stayed until even his name went into the Archive’s missing column.”`,
          choices:[
            {key:'ask', label:'“What did Hallow promise?”',
              reply:`“To keep the lamp until the harbor no longer needed it,” Sol says. “He mistook that for never being allowed to stop.”`},
            {key:'sit', label:'“Sit. Tell me about him while the tea cools.”',
              reply:`Sol smiles into his cup. “You’re the first person to ask in years. He had a terrible singing voice and the best lantern trim on the island.”`},
            {key:'carry', label:'“I’ll give Hallow’s name back to the watch.”',
              reply:`“Then don’t say it like a burden,” Sol says. “Say it like a name. He would have liked that.”`}
          ]},
        {speaker:'Orin Vale', glyph:'✦', title:'The one who was told to leave',
          text:`Orin joins them on the path, carrying his lantern low. “Hallow was my mentor,” he says. “I thought I failed him when I walked away.”\n\nHe looks up at the shrine lamp, still burning though no one has climbed to trim it in weeks. “He didn’t order me to stay. He told me to go live, because he believed the watch would end in my lifetime. He stayed behind with a promise he could no longer bear to break alone.”\n\nSol rests a hand on Orin’s shoulder. “You carried the lamp anyway, boy. That is not failure.”`},
        {speaker:'The First Watchman', glyph:'♜', title:'A watch kept past its welcome',
          text:`At the shrine arch, a grave-cold figure in an old keeper’s coat tends a wick that never seems to shorten. His face is lined with a century of patient exhaustion.\n\n“A watch kept past its welcome becomes a cage with a very nice view,” Hallow says. “I was told to stay until the harbor was safe. Then I was told the harbor could never be safe enough. Who will relieve me, Ultima—and what will you do with a man who forgot how to ask?”`,
          choices:[
            {key:'relieve', label:'“I relieve you. Go rest.”',
              reply:`Hallow’s fingers tremble against the lantern glass. “After all this time... those are the first words I have wanted to hear. Thank you.”`},
            {key:'share', label:'“Share the watch. No one stands alone again.”',
              reply:`“A watch with two shadows,” Hallow repeats, almost testing the shape of it. “I could learn that. I think I would like to.”`},
            {key:'honest', label:'“I can’t take it from you unless you let go.”',
              reply:`Hallow looks at Orin, then at Sol, then at Ultima. “Then ask me properly. I have waited a long time to be asked.”`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'A duel at the last wick',
          text:`Hallow sets down his coal-dark deck beside the shrine lamp. “One last watch, then. Not for Voss, not for the Archive. For the three of us who kept lighting it anyway.”`}
      ],
      duel:{name:'The First Watchman', title:'Hallow of the Shrine Lamp', theme:'grave', passive:{name:'Century of Silence', type:'lp', value:500, desc:'Starts with +500 LP.'}},
      end:{title:'Two Wicks on the Hill', text:`Hallow sets the lamp down and lets Orin trim the wick beside his own. For the first time in a century, two flames burn at Shrine Heights. “I had forgotten what it looks like to hand something over,” Hallow says, and walks down the path between Sol and Orin without looking back. The third witness is recorded.`},
      log:'Ultima gave Hallow’s name back to the shrine watch and relieved the First Watchman.'
    },
    bookSealed: {
      id:'bookSealed', kicker:'DROWNED ARCHIVE • THE UNWRITTEN PAGE', glyph:'✶', location:'Dark Ruins',
      title:'The Book Closed Open',
      objective:'Return beneath Dark Ruins with the three witnesses, answer the Ledger-Keeper’s final question, and decide the fate of the Book of Unkept Promises.',
      unlockText:'Gather all three witnesses first.',
      unlock:()=>!!state.story.witnessTide && !!state.story.witnessInk && !!state.story.witnessWatch,
      isDone:()=>!!state.story.bookSealed,
      complete:()=>{ state.story.bookSealed = true; },
      rewards:{coins:250, reputation:1},
      beats:[
        {speaker:'The Ledger-Keeper', glyph:'☽', title:'Three names, one blank page',
          text:()=>bookReflection(0) + `\n\nDown the silver stair, the Book of Unkept Promises lies open on the Archive’s stone table. Beside Elowen’s name is Bram’s oilskin. Beside Marrowmere is Sienna’s gold road. Beside Hallow is a second trimmed wick. The final page is still blank.`},
        {speaker:'Yugi Muto', glyph:'♟', title:'What we owe the unfinished',
          text:`Yugi stands beside Orin, the Puzzle warm in his palm. “Voss built this place to make sure no family ever woke to a Rare Hunter at the door,” he says. “He was afraid of what happens when a promise breaks. But he made the fear into a lock, and the lock hurt the very people he meant to protect.”\n\nThe Pharaoh’s voice joins his: “The three witnesses have answered. Now the book asks what the living still owe to promises that can no longer be kept. There is no right answer written here, Ultima. Only the one you will have to live with.”`},
        {speaker:'Ultima', glyph:'✵', title:'The last line of the Book',
          text:`The blank page waits. The seven relics do not glow to pressure him; they simply bear witness, as they have from the beginning. This answer will be permanent and recorded in the chronicle.`,
          choices:[
            {key:'release', tone:'good', permanent:true, majorKey:'The Unwritten Page',
              label:'GOOD • RELEASE THE UNKEPT PROMISES',
              quote:'“Let the names rest. Remember them without chaining the living to what the dead could not finish.”',
              detail:'Permanent choice: the Book becomes an open memorial beside the Harbor Beacon. +3 Reputation, +2 Morality.',
              reply:`Ultima lays his palm flat on the blank page. “They were meant,” he says. “That is enough. No one alive should be made to pay a debt the sea or the dark decided.”\n\nThe ink lifts from the page like warm embers and settles into a wall of names beside the Harbor Beacon, where anyone can read them and no one is asked to carry them. Orin bows his head. Yugi squeezes Ultima’s shoulder. “That’s the Bram answer,” he says softly. “And the Sienna answer. And the Hallow answer.”`,
              apply:()=>{ state.story.bookChoice = 'release'; state.reputation += 3; state.morality += 2; }},
            {key:'entrust', tone:'neutral', permanent:true, majorKey:'The Unwritten Page',
              label:'NEUTRAL • ENTRUST THEM TO A COUNCIL OF WITNESSES',
              quote:'“Keep the names, and let those who knew them decide what each one still means.”',
              detail:'Permanent choice: the Book is held in trust by a rotating council of island witnesses. +1 Reputation and +120 duel coins from the restored ferry funds.',
              reply:`Ultima writes a single line beneath the blank space: “ASK BEFORE YOU CARRY.” “Not one hand,” he says. “And not a lock. People who knew them decide what each promise still asks, if anything.”\n\nThe Archive answers with seven quiet bells. Orin smiles. “Slower, messier, and ours,” he says. “That is how a harbor stays a harbor.” The restored ferry funds open for the council’s first year.`,
              apply:()=>{ state.story.bookChoice = 'entrust'; state.reputation += 1; state.money += 120; }},
            {key:'seal', tone:'bad', permanent:true, majorKey:'The Unwritten Page',
              label:'BAD • KEEP THE BOOK UNDER ULTIMA’S SEAL',
              quote:'“Some promises are better left where no one can use them against each other.”',
              detail:'Permanent choice: the Book is sealed in the Archive’s inner vault under Ultima alone. +220 duel coins, −3 Reputation, −1 Morality.',
              reply:`Ultima closes the cover and sets his hand on the clasp. “I decide what comes out of this room,” he says. “Not a committee. Not a crowd.”\n\nThe Archive folds quietly inward. The vault opens with old coin and older silence. Yugi does not argue; he only sets two cups down on the stone table. “I’ll still bring you tea,” he says. “I just wish you’d asked us to sit with you first.”`,
              apply:()=>{ state.story.bookChoice = 'seal'; state.reputation -= 3; state.morality -= 1; state.money += 220; }}
          ]},
        {speaker:'The Ledger-Keeper', glyph:'☽', title:'One last account',
          text:`The page settles into its chosen shape. The Ledger-Keeper closes the Book and, for the first time, steps out from behind the table—a tall figure of ink and tide-water with a deck held loosely at its side.\n\n“I have carried every unkept promise for a hundred years and never once played for myself,” it says. “Before I can rest, I would like one duel with the person who decided what happens next. No shadows. No stakes but the answer.”`},
        {speaker:'Orin Vale', glyph:'✦', title:'The story continues',
          text:()=>bookReflection(1)}
      ],
      duel:{name:'The Ledger-Keeper', title:'Witness of the Unwritten Page', theme:'crown', passive:{name:'Open Account', type:'energy', value:1, desc:'Gains +1 energy every turn.'}},
      end:{title:'The Unwritten Page', text:`The Ledger-Keeper bows and fades into clear water. The Book of Unkept Promises has found its permanent place, and the three witnesses return to the harbor with lighter hands. The story of Starfall Isles is no longer about who holds the key—it is about who sits at the table.`},
      log:'Ultima gathered the three witnesses, made a permanent choice for the Book of Unkept Promises, and settled the Ledger-Keeper’s final account.'
    },
    morningAfter: {
      id:'morningAfter', kicker:'CRESCENT HARBOR • THE TABLE GROWS', glyph:'✵', location:'Harbor Square',
      title:'The Table Grows',
      objective:'Return to the harbor table with Yugi, see how every choice has shaped the island, and choose how the next ordinary morning begins.',
      unlockText:'Close the Book of Unkept Promises first.',
      unlock:()=>!!state.story.bookSealed,
      isDone:()=>!!state.story.morningAfter,
      complete:()=>{ state.story.morningAfter = true; },
      rewards:{coins:300, reputation:1, gift:'charm'},
      beats:[
        {speaker:'Starfall Isles', glyph:'✵', title:'What the third act leaves behind',
          text:()=>bookReflection(2)},
        {speaker:'The Seven Relics', glyph:'✦', title:'What the witnesses say now',
          text:`The seven Millennium Items lie beside the teapot, ordinary gold in ordinary light.\n\n“You did not try to make the past perfect,” says the Nameless Pharaoh. “You gave it witnesses. That is the harder mercy.”\n\n“I saw a fisherman stop looking at the horizon,” says the Watching Eye. “I count that among your finest victories.”\n\n“You asked an old watchman to sit down,” says the Serpent’s Will. “Oddly, that required more courage than any duel.”\n\n“You returned a road instead of building a monument,” says the Thief’s Echo. “I am beginning to understand why you keep inviting me to the table.”\n\n“The scale is level,” says the Justiciar. “Memory on one side, freedom on the other. Neither outweighs the other now.”\n\n“Every door you opened, you left open behind you,” says the Gatekeeper. “Even the one you chose to close. That was asked of you, at least.”\n\n“I kept the margins clear,” says the Silent Scribe. “The next pages are yours—and theirs.”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'One more place at the table',
          text:`Yugi carries a chair out into the square. Joey is already arguing with Kestrel about a rematch. Tea is showing Sienna how to bandage a duelist’s bruised pride. Bram and Vesper are comparing wind readings, Maren and Sol are trimming lanterns together, and Orlo is frantically adding the morning’s events to his ruin ledger.\n\n“Everyone you dueled is here now,” Yugi says, smiling. “Even the ones who started out as strangers on a road. What should we do with a morning that belongs to all of us?”`,
          choices:[
            {key:'table', label:'“Set one more place. Nobody should have to knock twice.”',
              reply:`Yugi sets down an extra chair, then another. Mai rolls her eyes and goes to fetch two more cups anyway. “Careful,” she says. “At this rate you’ll have to buy a longer table.”`},
            {key:'lamp', label:'“Walk the three lamps together before breakfast.”',
              reply:`Orin lights his lantern and falls in beside Ultima. “Beacon, gate, shrine,” he says. “Three promises, and a whole harbor walking under them. That’s a good way to start a day.”`},
            {key:'teach', label:'“Teach someone the game from the very beginning.”',
              reply:`A kid from the shop is already hovering by Ivy’s counter with a deck too big for his hands. Ultima kneels to help him shuffle. “First lesson,” Ultima says. “The cards are fun. The person across the table matters more.”`}
          ]},
        {speaker:'Ultima', glyph:'✵', title:'The unwritten morning',
          text:()=>bookReflection(3)}
      ],
      end:{title:'The Unwritten Morning', text:`The Book is closed, the lamps are lit, and the harbor square is full of people who chose to stay. Ultima’s story began with one friend asking for help and grew into a table with room for everyone who answered the call. Starfall Isles will remember—and tomorrow is already on its way.`},
      log:'Ultima gathered the harbor circle and all the island duelists for a new ordinary morning, and chose how to keep the table open.'
    }
  };

  // Spoken exchanges layered onto each story beat. Keeping these separate from the
  // narrative beats lets old saves keep their beat progress while every scene gains
  // more back-and-forth between the characters.
  const STORY_DIALOGUE = {
    harborOath: {
      0: [
        ['Joey Wheeler', '“And no small print this time. I’ve read enough small print to last me a lifetime.”'],
        ['Téa Gardner', '“Joey, you have never read small print in your life.”'],
        ['Joey Wheeler', '“I’ve had it read to me. Same thing.”'],
        ['Tristan Taylor', '“He practiced that joke on the walk over. Give him his moment.”'],
        ['Mai Valentine', '“Can we be serious for five minutes?”'],
        ['Yugi Muto', '“That’s all I’m asking for. Five minutes, and an honest promise.”']
      ],
      1: [
        ['Joey Wheeler', '“I’m not letting that happen to another kid. Not while I’ve got a deck and a loud voice.”'],
        ['Tristan Taylor', '“Then we fill the seats again. People show up when somebody stands first.”'],
        ['Mai Valentine', '“Or when the ones who stood stop disappearing. Fear keeps a harbor quiet better than any lock.”']
      ],
      2: [
        ['Téa Gardner', '“So what does this harbor get from you, Ultima? Not a speech. A promise you can keep on a bad day.”'],
        ['Joey Wheeler', '“And nothing fancy. Fancy promises fall apart in the rain.”'],
        ['Yugi Muto', '“Whatever you choose, I’ll stand by it—as long as you can stand by it too.”']
      ],
      3: [
        ['Mai Valentine', '“Take your time. We’re not going anywhere.”'],
        ['Tristan Taylor', '“Speak plainly. That’s all any of us want.”'],
        ['Yugi Muto', '“No right answer, Ultima. Just yours.”']
      ],
      4: [
        ['Joey Wheeler', '“So what’s the first move? Please say something I can hit with a card.”'],
        ['Yugi Muto', '“The Duelist Kingdom Gate. If the Hunters want to use the old road against us, we’ll walk it first.”'],
        ['Mai Valentine', '“And if they’re already waiting there?”'],
        ['Yugi Muto', '“Then they’ll find out what a promise looks like when it has witnesses.”'],
        ['Téa Gardner', '“I’m bringing the first-aid kit anyway.”']
      ]
    },
    rodWhisper: {
      0: [
        ['The Serpent’s Will', '“Most people hold a relic like a weapon. You hold it like a question. Interesting.”'],
        ['Ultima', '“I’m holding it like a responsibility. You’d do well to remember the difference.”'],
        ['The Serpent’s Will', '“A responsibility. Yes. I will try that word on.”']
      ],
      1: [
        ['Ultima', '“Voss. You keep saying his name like he is still here.”'],
        ['The Serpent’s Will', '“Men like Voss are never fully gone. They leave the shape of their certainty behind.”'],
        ['Ultima', '“The Lamplighters shut him in. Why didn’t they destroy him?”'],
        ['The Serpent’s Will', '“Because binding a story and burning it are different things. They were keepers, not butchers. Perhaps they were wrong.”']
      ],
      2: [
        ['The Serpent’s Will', '“You are deciding how to carry me. Good. I would rather be carried carefully than obeyed.”'],
        ['Ultima', '“Then stop trying to sound like an order.”'],
        ['The Serpent’s Will', '“Habit. I am told it is becoming.”']
      ],
      3: [
        ['The Serpent’s Will', '“Below us, the old stones are listening. I had forgotten how much I disliked that.”'],
        ['Ultima', '“You can hear the Archive from here?”'],
        ['The Serpent’s Will', '“I can hear something counting. Seventeen steps down. Six left to turn. A door with seven empty sockets.”'],
        ['Ultima', '“Then we’ll open it with consent, not command.”'],
        ['The Serpent’s Will', '“How irritatingly decent of you.”']
      ]
    },
    keeperWarning: {
      0: [
        ['Sol', '“Put that lantern down, Ultima. It’s not going to bite. It’s had plenty of chances.”'],
        ['Ultima', '“You were expecting me?”'],
        ['Sol', '“I was expecting the Rod to bring someone. The Rod has always been a restless thing.”']
      ],
      1: [
        ['Sol', '“Necrova. I wondered whether the stone still knew my name.”'],
        ['Necrova', '“Stone remembers every footstep, watchman. The lamp only remembers the promises.”'],
        ['Ultima', '“You two have met?”'],
        ['Necrova', '“We have passed each other in the dark. It is easier to be civil down here.”']
      ],
      2: [
        ['Ultima', '“How many lamps are there?”'],
        ['Sol', '“Three that matter. Beacon, Archive Gate, Shrine. The harbor lit them from the same flame.”'],
        ['Ultima', '“And if one goes dark?”'],
        ['Sol', '“Then the next grows heavier. When all three are out, the stair opens. That is what Voss has been waiting for.”']
      ],
      3: [
        ['Sol', '“There is no right answer I’m fishing for. Tell me what you actually mean.”'],
        ['Necrova', '“A promise made to a lantern is still a promise. Choose it with care.”']
      ],
      4: [
        ['Sol', '“When you find the lamps, remember they are not doors to kick open.”'],
        ['Ultima', '“They’re promises to keep.”'],
        ['Sol', '“Now you sound like a Lamplighter. Don’t tell Orin I said that.”'],
        ['Ultima', '“Orin?”'],
        ['Sol', '“You’ll meet him when the stair opens. He’s been waiting longer than I have.”']
      ]
    },
    ringWhisper: {
      0: [
        ['The Thief’s Echo', '“You’re walking among broken pillars with a smile. I always liked that about you.”'],
        ['Ultima', '“You’re a ring. You don’t have opinions about my smile.”'],
        ['The Thief’s Echo', '“I have several. Most of them are flattering.”'],
        ['The Thief’s Echo', '“The page is real. I watched them hide it. They were so proud of their little wax seal.”']
      ],
      1: [
        ['The Thief’s Echo', '“Share it, copy it, keep it. Three different stories. I want to see which one you think is yours.”'],
        ['Ultima', '“You’re enjoying this.”'],
        ['The Thief’s Echo', '“Immensely.”']
      ],
      2: [
        ['The Thief’s Echo', '“A cage built from good intentions. That’s Voss. He’ll offer you a key and call it peace.”'],
        ['Ultima', '“You sound like you’ve met him.”'],
        ['The Thief’s Echo', '“I’ve stolen from better men. He was the only one who thanked me afterward.”']
      ]
    },
    estatePlan: {
      0: [
        ['Pegasus Crawford', '“Tea? The rose tea is from the garden. I find it tastes less bitter when the roses aren’t cut.”'],
        ['Ultima', '“You’re stalling, Pegasus.”'],
        ['Pegasus Crawford', '“I am savoring. There is a difference, I am told.”']
      ],
      1: [
        ['Yugi Muto', '“Grandpa always said a game shop should have one crooked shelf and one chair that squeaks.”'],
        ['Pegasus Crawford', '“I could arrange for the chair. The crooked shelf may be beyond my talents.”'],
        ['Yugi Muto', '“You’d be surprised. He’s got a whole system.”']
      ],
      2: [
        ['Pegasus Crawford', '“I will honor whichever future you choose. That is not generosity; it is the least a host owes a guest.”'],
        ['Yugi Muto', '“And I’ll help. Whatever we build, we build it together.”']
      ],
      3: [
        ['Pegasus Crawford', '“One more thing. When guests come to this house, I would like them to leave lighter than they arrived.”'],
        ['Ultima', '“That sounds like a promise.”'],
        ['Pegasus Crawford', '“I believe it is. I have not made one of those in some time.”']
      ]
    },
    grandpaHome: {
      0: [
        ['Solomon “Grandpa” Muto', '“No, no, sit. You’ve got the look of someone who’s been fighting shadows on an empty stomach.”'],
        ['Ultima', '“It’s that obvious?”'],
        ['Solomon “Grandpa” Muto', '“It’s always obvious. That’s why I made extra.”'],
        ['Yugi Muto', '“Grandpa, you didn’t know we were coming.”'],
        ['Solomon “Grandpa” Muto', '“I knew I’d feed somebody.”']
      ],
      1: [
        ['Solomon “Grandpa” Muto', '“Now, what’s this about a dark archive and a star in the sky?”'],
        ['Yugi Muto', '“It’s a long story, Grandpa.”'],
        ['Solomon “Grandpa” Muto', '“Then eat while you tell it. Stories are better with stew.”']
      ],
      2: [
        ['Yugi Muto', '“I used to think Grandpa rebuilding the same deck was boring.”'],
        ['Solomon “Grandpa” Muto', '“It was boring. That was the point. Some things should be boring in a good way.”'],
        ['Yugi Muto', '“It wasn’t boring. It was safe.”']
      ],
      3: [
        ['Solomon “Grandpa” Muto', '“So. What are you planning to do with all that power you’re collecting?”'],
        ['Ultima', '“Ask me plainly, huh?”'],
        ['Solomon “Grandpa” Muto', '“At my table, everyone gets asked plainly.”']
      ],
      4: [
        ['Yugi Muto', '“I’ll walk you back to the square.”'],
        ['Solomon “Grandpa” Muto', '“And you, Ultima—door’s open. Lunch is at noon, which means whenever you’re hungry.”'],
        ['Ultima', '“That’s noon?”'],
        ['Solomon “Grandpa” Muto', '“Exactly.”']
      ]
    },
    sevenRelics: {
      0: [
        ['Yugi Muto', '“I’ve seen these relics apart. Together, they feel like a room full of people listening.”'],
        ['Ultima', '“Does that mean they approve?”'],
        ['Yugi Muto', '“It means they’re waiting to hear what we do next.”']
      ],
      1: [
        ['The Nameless Pharaoh', '“A friend asked for help, and you answered.”'],
        ['The Serpent’s Will', '“And I am still waiting to hear the part where he takes orders from me.”'],
        ['The Thief’s Echo', '“You’re never going to let that go, are you?”'],
        ['The Watching Eye', '“He is not. I can see it in every version of him.”']
      ],
      2: [
        ['Yugi Muto', '“Tomorrow—or whenever you’re ready—I want to duel you with everything I have.”'],
        ['Ultima', '“You’re not worried I’ll take it easy on you?”'],
        ['Yugi Muto', '“If you took it easy on me, I’d make you duel me again.”']
      ],
      3: [
        ['The Watching Eye', '“He means it. I can see his heart.”'],
        ['Yugi Muto', '“Please don’t look at my heart. It’s nervous enough.”'],
        ['The Justiciar', '“Nervous hearts often make the honest choice. Weigh it well, Ultima.”']
      ],
      4: [
        ['The Seven Voices', '“We will be watching—as witnesses, not judges.”'],
        ['Yugi Muto', '“Good. I’d rather have witnesses than a verdict.”'],
        ['Ultima', '“And I’d rather have a friend across the table than seven relics on the shelf.”'],
        ['Yugi Muto', '“Bold words. I’m holding you to them.”']
      ]
    },
    afterCeremony: {
      0: [
        ['Joey Wheeler', '“Hey! Don’t think I didn’t see that last turn. That was nasty, Ultima. Nasty in a good way!”'],
        ['Téa Gardner', '“Joey, you shouted loud enough to wake every gull on the island.”'],
        ['Joey Wheeler', '“They deserved to hear about it!”']
      ],
      1: [
        ['The Nameless Pharaoh', '“You fought well, both of you.”'],
        ['Ultima', '“You saw it all?”'],
        ['The Nameless Pharaoh', '“Every card. Every choice. I would expect nothing less from Yugi’s friend.”'],
        ['Yugi Muto', '“And from my friend too.”']
      ],
      2: [
        ['Téa Gardner', '“Ultima! Is that supposed to happen?”'],
        ['Joey Wheeler', '“If it’s not, I’d appreciate everybody looking less calm about it.”'],
        ['Tristan Taylor', '“That light’s coming from Dark Ruins. Straight above the pillars.”'],
        ['Mai Valentine', '“Then we don’t stand under it. We go find out what it wants.”']
      ],
      3: [
        ['Yugi Muto', '“I think our next chapter just started without asking.”'],
        ['Ultima', '“It’s rude not to knock.”'],
        ['Yugi Muto', '“It’s the sky. I don’t think it knows how.”']
      ],
      4: [
        ['Joey Wheeler', '“So... do we bring snacks? I’m bringing snacks.”'],
        ['Téa Gardner', '“We’re not walking into a mystic staircase with a picnic basket.”'],
        ['Mai Valentine', '“Let him bring the basket, Tea. We’ll call it a long walk.”'],
        ['Yugi Muto', '“We leave in the morning. Tell Grandpa where we’re going.”'],
        ['Ultima', '“Together?”'],
        ['Yugi Muto', '“Together.”']
      ]
    },
    starfallBegins: {
      0: [
        ['Orin Vale', '“Easy. The stair won’t bite. The thing under it might.”'],
        ['Ultima', '“And you are?”'],
        ['Orin Vale', '“Orin Vale. Lamplighter. Or I was, before the lamps decided they’d had enough of me.”'],
        ['Ultima', '“The lamps decided?”'],
        ['Orin Vale', '“Metaphorically. Mostly.”']
      ],
      1: [
        ['Orin Vale', '“Seven relics answered, and a Ceremonial Duel rang the old bell. That woke the Archive.”'],
        ['Ultima', '“And waking the Archive woke him.”'],
        ['Orin Vale', '“Regent Voss.”'],
        ['Ultima', '“You say his name like a bad tooth.”'],
        ['Orin Vale', '“He was a good ruler on paper. The paper was the problem.”']
      ],
      2: [
        ['Orin Vale', '“Three lamps keep him dreaming. All three are dark now.”'],
        ['Ultima', '“So the lock is going to fail.”'],
        ['Orin Vale', '“The lock already failed. We’re just having a polite conversation before it notices.”'],
        ['Ultima', '“And what do you need from me?”'],
        ['Orin Vale', '“Someone who can walk into a story and come out with people still free. That’s a rare thing.”']
      ],
      3: [
        ['Orin Vale', '“Shall we see what the old Regent has been keeping?”'],
        ['Ultima', '“You’re not going to warn me to be careful?”'],
        ['Orin Vale', '“I’m going to ask you what you want to find. That’s more useful.”'],
        ['Ultima', '“I want to find a way to keep everyone free.”'],
        ['Orin Vale', '“Good. Hold on to that. The Archive is very good at making people forget what they came for.”']
      ]
    },
    archiveFound: {
      0: [
        ['Orin Vale', '“The stair takes a long time to descend. Don’t look down.”'],
        ['Ultima', '“Is it because of the height?”'],
        ['Orin Vale', '“It’s because the water is looking back.”'],
        ['Orin Vale', '“The Archive isn’t a place for books. It’s a place for promises.”']
      ],
      1: [
        ['The Tidebound Oracle', '“I remember you. Not the you standing here. The you who has not happened yet.”'],
        ['Ultima', '“That’s either comforting or unnerving.”'],
        ['The Tidebound Oracle', '“Most true things are both.”'],
        ['Orin Vale', '“She’s the Archive’s memory. She doesn’t open the way for anyone who hasn’t proven they can carry what they find.”']
      ],
      2: [
        ['The Tidebound Oracle', '“Can you meet your own story without flinching? Defeat the Echo, and the Archive will remember you as its guest.”'],
        ['Ultima', '“No pressure.”'],
        ['Orin Vale', '“On the bright side, if you lose, I’ll make sure the Archive remembers your name.”'],
        ['Ultima', '“That is not reassuring.”'],
        ['Orin Vale', '“I’m a Lamplighter. Reassuring isn’t in the job description.”']
      ],
      3: [
        ['Orin Vale', '“Whenever you’re ready. The Archive has all the time there is.”'],
        ['Ultima', '“But I’m guessing I don’t.”'],
        ['Orin Vale', '“You guessed right. The lamps won’t stay dark forever.”']
      ]
    },
    lamplighterMet: {
      0: [
        ['Orin Vale', '“Figured. Voss has drowned the wicks in forgetfulness.”'],
        ['Ultima', '“And the lamps can’t be relit down here?”'],
        ['Orin Vale', '“Not alone. We have to go back up and relight them where the harbor can see.”']
      ],
      1: [
        ['Orin Vale', '“A lamp can’t be forced. You face what guards it, and you give it a better answer than the one that went dark.”'],
        ['Ultima', '“What if I don’t have a better answer?”'],
        ['Orin Vale', '“Then you listen until you do. That’s what half the watch is.”']
      ],
      2: [
        ['Orin Vale', '“Voss will hear every lamp you light. He is very patient and very old, and he will try to make you believe safety matters more than freedom.”'],
        ['Ultima', '“It sounds reasonable.”'],
        ['Orin Vale', '“That’s how you know it’s him. Reasonable is his favorite mask.”']
      ],
      3: [
        ['Orin Vale', '“What do you say we do with the light?”'],
        ['Ultima', '“You’re asking me?”'],
        ['Orin Vale', '“I’m done deciding alone. Look where it got the last watch.”']
      ],
      4: [
        ['Orin Vale', '“The Harbor Beacon first. It’s the oldest. The Unlit Tide has been sitting under it since the last storm.”'],
        ['Ultima', '“Any advice?”'],
        ['Orin Vale', '“When Voss starts talking, he’ll sound reasonable. Don’t argue with him. Answer him.”'],
        ['Ultima', '“What’s the difference?”'],
        ['Orin Vale', '“Arguments are about winning. Answers are about meaning it.”']
      ]
    },
    lamp1: {
      0: [
        ['Orin Vale', '“This was the first lamp ever lit on Starfall. A fisherman promised the sea he would come home.”'],
        ['Ultima', '“And the harbor believed him enough to light a lamp.”'],
        ['Orin Vale', '“That’s the whole trick. Someone has to believe first.”']
      ],
      1: [
        ['The Unlit Tide', '“No one comes back. The sea keeps what it takes. Promises are only words floating on water.”'],
        ['Orin Vale', '“Don’t try to argue it out of its grief. Show it a different answer.”'],
        ['Ultima', '“And if it won’t listen?”'],
        ['Orin Vale', '“Then you duel with every card you’ve got and mean it.”']
      ],
      2: [
        ['The Unlit Tide', '“You would promise the sea? The sea has heard promises before.”'],
        ['Ultima', '“I’m not promising the sea. I’m promising the people waiting on the pier.”'],
        ['Orin Vale', '“Light the wick, Ultima. Not with words. With what you do.”']
      ]
    },
    lamp2: {
      0: [
        ['The Keeper of Embers', '“Another Lamplighter. Another one who thinks a single bright night can make up for all the dark ones.”'],
        ['Orin Vale', '“He was a good keeper once. Voss didn’t corrupt him with power. He wore him down with disappointment.”'],
        ['Ultima', '“Three hundred years is a long time to be disappointed.”']
      ],
      1: [
        ['The Keeper of Embers', '“I kept this gate for three hundred years. I watched promises break one by one.”'],
        ['Ultima', '“And you decided the kindest thing was to let the fire go out.”'],
        ['The Keeper of Embers', '“I decided no one should expect it to save them.”'],
        ['Orin Vale', '“That’s not kindness, old friend. That’s just being tired.”']
      ],
      2: [
        ['The Keeper of Embers', '“Prove me wrong, if you can. Or leave me in peace.”'],
        ['Ultima', '“I’m not here to prove anything. I’m here to relight the lamp.”'],
        ['The Keeper of Embers', '“Then say something worth the spark.”']
      ],
      3: [
        ['The Keeper of Embers', '“If I light it again, what happens when it goes out?”'],
        ['Orin Vale', '“Then we light it again. That’s the part you forgot.”'],
        ['The Keeper of Embers', '“And if no one comes?”'],
        ['Ultima', '“Then I’ll come. That’s what a promise is for.”']
      ]
    },
    lamp3: {
      0: [
        ['Orin Vale', '“Voss made this one himself. He didn’t put a monster here. He put a chorus.”'],
        ['Ultima', '“A chorus?”'],
        ['Orin Vale', '“Listen. They’ll be very reasonable. They always are.”']
      ],
      1: [
        ['The Hollow Choir', '“No one has to choose. We will choose for you. No one has to lose. We will take the risk away.”'],
        ['Ultima', '“You forgot the part where you take our voices.”'],
        ['The Hollow Choir', '“We keep them safe.”'],
        ['Orin Vale', '“They’re not lying about the offer. That’s what makes them frightening.”']
      ],
      2: [
        ['Ultima', '“A mistake is not the same as a cage.”'],
        ['The Hollow Choir', '“Then you will make mistakes.”'],
        ['Ultima', '“Yes. Mine. That’s the difference.”'],
        ['Orin Vale', '“Seven threads, one wick. Pull them loose!”']
      ]
    },
    regentConfronted: {
      0: [
        ['Regent Voss', '“Ultima. I have watched every choice you made. You have a rare gift for making people believe the next morning will be better.”'],
        ['Ultima', '“You sound like you miss it.”'],
        ['Regent Voss', '“I used to have that gift too. Then I learned what it costs to be wrong about tomorrow.”'],
        ['Orin Vale', '“Don’t let him make you hate him. That’s another cage.”']
      ],
      1: [
        ['Regent Voss', '“I built the Archive so no family would ever wake to a Rare Hunter at the door.”'],
        ['Ultima', '“And in doing so, you became the Hunter at everyone’s door.”'],
        ['Regent Voss', '“A Hunter takes. I protect. The distinction matters.”'],
        ['Orin Vale', '“Tell that to the people who never got to choose.”']
      ],
      2: [
        ['Regent Voss', '“You carry seven relics that can open anything. I offer a covenant that never changes, written by someone who cares enough to enforce it.”'],
        ['Ultima', '“A promise that removes the choice to break it is just a lock.”'],
        ['Orin Vale', '“Careful. He’ll turn that around.”'],
        ['Regent Voss', '“Let us see which story holds.”']
      ],
      3: [
        ['Regent Voss', '“One duel. Your freedom against my order. No tricks. No pets. No shadow.”'],
        ['Ultima', '“Just the game we both love.”'],
        ['Regent Voss', '“Played to its end.”'],
        ['Orin Vale', '“The court is yours, Ultima. All three lamps are watching.”']
      ]
    },
    covenantDone: {
      0: [
        ['Orin Vale', '“I’ve held my lamp to that page for a hundred years. It never once answered.”'],
        ['Ultima', '“It wasn’t waiting for your lamp.”'],
        ['Orin Vale', '“No. It was waiting for someone who could choose without being told.”']
      ],
      1: [
        ['Orin Vale', '“Open it to everyone, share it through a council, or seal it under your own hand.”'],
        ['Ultima', '“You’ve seen all three tried?”'],
        ['Orin Vale', '“I’ve seen the last one tried. It’s why we’re standing down here.”']
      ],
      2: [
        ['The Seven Relics', '“We do not choose for him.”'],
        ['Orin Vale', '“They’re waiting.”'],
        ['Ultima', '“So am I.”'],
        ['Orin Vale', '“Then choose, Ultima. Not for the harbor. For the person you want to be tomorrow.”']
      ],
      3: [
        ['Orin Vale', '“Whatever you choose, I’ll keep my lamp lit.”'],
        ['Ultima', '“Even if I choose wrong?”'],
        ['Orin Vale', '“Especially then. That’s when a light matters most.”']
      ],
      4: [
        ['Orin Vale', '“The golden sheet settled into a card. The Archive will remember this moment.”'],
        ['Ultima', '“Will it remember us kindly?”'],
        ['Orin Vale', '“Kindly isn’t the Archive’s job. Remembering is. What we do next is ours.”'],
        ['Ultima', '“Then let’s go tell the harbor.”'],
        ['Orin Vale', '“And have that tea. I wasn’t joking about the pot.”']
      ]
    },
    epilogueDone: {
      0: [
        ['Téa Gardner', '“Do you think the harbor feels different?”'],
        ['Joey Wheeler', '“It’s louder. Good louder.”'],
        ['Mai Valentine', '“It’s still standing. That’s a start.”']
      ],
      1: [
        ['The Nameless Pharaoh', '“You protected a friend first. Everything else followed from that.”'],
        ['Ultima', '“It got a lot heavier than protecting one friend.”'],
        ['The Nameless Pharaoh', '“The first promise always does. That is why it matters.”']
      ],
      2: [
        ['Ultima', '“This place feels like home.”'],
        ['Yugi Muto', '“It’s supposed to. You built it with people who chose to stay.”']
      ],
      3: [
        ['Yugi Muto', '“So. The Archive is settled. The lamps are lit. What are you going to do with all these ordinary mornings?”'],
        ['Ultima', '“Eat breakfast first.”'],
        ['Yugi Muto', '“Now you’re talking.”']
      ],
      4: [
        ['Yugi Muto', '“Same time tomorrow?”'],
        ['Ultima', '“Same time tomorrow.”'],
        ['Orin Vale', '“Bring a lamp. Or just bring yourself. The light’s better with company.”']
      ]
    },
    bookOfNames: {
      0: [
        ['Orin Vale', '“It came in with the tide, right beneath the beacon. No seal, no wax, no court stamp. Just salt and a title.”'],
        ['Yugi Muto', '“‘The Book of Unkept Promises.’ That’s not a title you write for fun.”'],
        ['Orin Vale', '“No. And it isn’t finished. There are spaces beside the names—like it’s waiting for somebody to stand up.”']
      ],
      1: [
        ['Yugi Muto', '“Grandpa used to say a promise is easy to make when the kettle’s hot and the sun’s out.”'],
        ['Joey Wheeler', '“Yeah, and hard to keep when the deck’s against you. Don’t look at me like that—I’m being profound.”'],
        ['Mai Valentine', '“Funny. Half the people who run from a promise are just afraid of being the one who has to say no.”'],
        ['Téa Gardner', '“Or afraid of being the one left waiting. Both hurt.”'],
        ['The Nameless Pharaoh', '“A wound is not cured by pretending it never happened. Nor by forcing the living to pay it forever.”']
      ],
      2: [
        ['Yugi Muto', '“Whatever you pick, Ultima, I’m with you. Just... don’t pick it because you think it’s the only way to look strong.”'],
        ['Orin Vale', '“Read it loud, carry it quietly, ask it questions. All three are honest answers. Only one of them is yours.”']
      ],
      3: [
        ['The Ledger-Keeper', '“Three names have no witness. Not because no one loved them—because no one was left who could bear to speak them aloud.”'],
        ['Ultima', '“Then we start with the one that’s still close enough to touch.”'],
        ['Orin Vale', '“Bram Tidewater. Moonlit Pier. He has been checking that horizon longer than I have been keeping lamps.”'],
        ['Yugi Muto', '“Let’s go with him.”']
      ]
    },
    witnessTide: {
      0: [
        ['Bram Tidewater', '“You found his name in there, didn’t you? I didn’t even tell Sol.”'],
        ['Ultima', '“Elowen. Home by the second lamp.”'],
        ['Bram Tidewater', '“He had this ridiculous idea that if he came back after the second lamp was lit, it would mean he’d made it through the storm. Silly, right?”'],
        ['Ultima', '“It was a promise. Those aren’t silly.”'],
        ['Bram Tidewater', '“No. That’s why I kept it after I stopped believing in it.”']
      ],
      1: [
        ['The Drowned Witness', '“Bram. You look older than the water.”'],
        ['Bram Tidewater', '“You look exactly like the day you left. That’s not fair.”'],
        ['The Drowned Witness', '“Fair had nothing to do with the storm. I meant to come home. I want you to know I meant it.”'],
        ['Orin Vale', '“The beacon’s burning, Bram. It has been burning a long time.”'],
        ['Bram Tidewater', '“I know. I just never let myself look at it without looking past it.”']
      ],
      2: [
        ['The Drowned Witness', '“One duel, then. Not to win your grief back. To see if you can stand still while the tide says its name.”'],
        ['Ultima', '“I’m ready.”'],
        ['Bram Tidewater', '“I’ll be right here, Ultima. No checking the horizon this time.”']
      ]
    },
    witnessInk: {
      0: [
        ['Sienna Vale', '“Everyone tells me to redraw the coast. Nobody tells me where the village went.”'],
        ['Yugi Muto', '“Your mentor promised them a road to the harbor, didn’t he?”'],
        ['Sienna Vale', '“He said a map without a name is just a warning with better handwriting. I kept leaving the blank because I couldn’t bear to make it official.”'],
        ['Ultima', '“Then we write it together.”']
      ],
      1: [
        ['The Ink That Forgot', '“A name is a handle. Someone can pick it up and use it against the people who carry it.”'],
        ['Téa Gardner', '“And erasing it decides for them that they were never there. That’s not protection. That’s a second disappearance.”'],
        ['Yugi Muto', '“If they wanted to be forgotten, they’d have had a say in it.”'],
        ['Sienna Vale', '“Marrowmere. There. I said it. The paper didn’t bite.”']
      ],
      2: [
        ['The Ink That Forgot', '“Then defend the name, cartographer. Defend the right of a place to be remembered on its own terms.”'],
        ['Sienna Vale', '“With a road instead of a monument. Promise.”'],
        ['Ultima', '“Let’s finish this.”']
      ]
    },
    witnessWatch: {
      0: [
        ['Sol', '“Hallow never missed a trimming in forty years. Not one.”'],
        ['Ultima', '“And when the harbor finally got quiet?”'],
        ['Sol', '“He decided quiet meant the watch was more important than the watchman. That’s a mistake I’ve seen good people make.”'],
        ['Orin Vale', '“He told me to go live my life. I thought he was pushing me away. He was giving me the only gift he still had.”']
      ],
      1: [
        ['Orin Vale', '“Every time I lit a lamp after that, I thought I was doing it wrong because I wasn’t him.”'],
        ['Sol', '“You lit them anyway, boy. That’s what he taught you, whether he meant to or not.”'],
        ['Yugi Muto', '“Sometimes the person who stays and the person who leaves both carry the same promise. It just weighs differently.”']
      ],
      2: [
        ['The First Watchman', '“Orin. You grew tall.”'],
        ['Orin Vale', '“I came back as often as I could, Hallow. I’m sorry I thought leaving meant failing you.”'],
        ['The First Watchman', '“It was the best lesson I ever gave. I was just too stubborn to enjoy it until now.”'],
        ['Ultima', '“Nobody has to stand on this hill alone anymore.”']
      ],
      3: [
        ['The First Watchman', '“One last watch. Then I will put down the deck and let somebody else hold the lantern.”'],
        ['Orin Vale', '“I’ll hold it with you, Hallow. For as long as you want to stand.”'],
        ['Hallow', '“And after that, I’ll sit. I have forgotten how.”']
      ]
    },
    bookSealed: {
      0: [
        ['Orin Vale', '“Three witnesses. Three answers. I never thought I would see this page with my own eyes.”'],
        ['Yugi Muto', '“Bram stopped checking the horizon. Sienna drew a road. Hallow sat down. Those are bigger than any duel we fought down here.”'],
        ['The Ledger-Keeper', '“And yet the last page is still blank. A book like this cannot close itself.”']
      ],
      1: [
        ['The Nameless Pharaoh', '“Voss feared the cost of a broken promise. You have learned that the cost of refusing to remember is just as high.”'],
        ['The Serpent’s Will', '“And you did it without one order from me. How tiresomely admirable.”'],
        ['The Thief’s Echo', '“Careful, Ultima. Whatever you choose here, someone will have to live inside it tomorrow. Make sure it is someone you can still look at in the mirror.”'],
        ['Yugi Muto', '“Whatever you decide, I’ll help carry the mornings after it.”']
      ],
      2: [
        ['Orin Vale', '“There is no decree waiting in the stone. Only the answer you choose to give.”'],
        ['Yugi Muto', '“Take your time, Ultima. We’re not going anywhere.”']
      ],
      3: [
        ['The Ledger-Keeper', '“I kept the accounts so no one else would have to. It turns out keeping them forever is its own kind of weight.”'],
        ['Ultima', '“Then let me give you a duel—and an ending.”'],
        ['The Ledger-Keeper', '“At last. I have been waiting a very long time to be played against someone who means it.”']
      ],
      4: [
        ['Orin Vale', '“A promise does not have to last forever to be worth making. I think that was the whole lesson.”'],
        ['Yugi Muto', '“And the harbor is still here to argue about it over breakfast. That’s my favorite part.”'],
        ['The Seven Voices', '“We bear witness. We do not choose for him.”']
      ]
    },
    morningAfter: {
      0: [
        ['Mira', '“I charted this harbor for years and never drew the table in the square. It turns out it’s the most important landmark on the island.”'],
        ['Whimsy', '“If I drew it, I’d add confetti. And a little sign that says ‘no perfect endings required.’”'],
        ['Necrova', '“Even the old cemetery seems quieter this morning. Not empty. Simply at peace with being remembered.”']
      ],
      1: [
        ['The Nameless Pharaoh', '“You answered a friend. Everything else grew from that single choice.”'],
        ['The Watching Eye', '“I see a table full of people who chose to stay. That is a rare and stubborn kind of magic.”'],
        ['The Silent Scribe', '“The margins are clear. The story is yours to keep writing, together.”']
      ],
      2: [
        ['Joey Wheeler', '“Hey! Kestrel just said my lucky deck was ‘statistically adorable.’ I’m dueling him after breakfast.”'],
        ['Kestrel', '“I said it with respect!”'],
        ['Bram Tidewater', '“I’ll be at the pier by noon. Not looking for a boat. Just bringing bread.”'],
        ['Sienna Vale', '“And I’m drawing the table on my map. With the chairs. All of them.”'],
        ['Yugi Muto', '“See? Same time tomorrow—and tomorrow, and tomorrow.”']
      ],
      3: [
        ['Yugi Muto', '“Same time tomorrow, Ultima?”'],
        ['Ultima', '“Same time tomorrow.”'],
        ['Orin Vale', '“I’ll bring the tea. Somebody remind me to trim the shrine wick on the way.”']
      ]
    }
  };

  // Spouse-tailored finale voices: travel, pre-battle vow, and harbor sunset.
  const WIFE_FINALE_VOICE = {
    travel:{
      mira:'Mira folds her harbor chart into Ultima’s coat. “I charted a hundred routes, and the only one I want is the one that leads beside you—even into a memory world.”',
      ivy:'Ivy locks the shop and slips a lucky charm into his pocket. “I’m coming with you. Somebody has to make sure you come back for the ledger.”',
      mai:'Mai falls into step beside him, wind in her hair. “I’m not staying behind while you walk into a fortress or a shadow. I choose the road with you.”',
      tea:'Téa takes his hand for one steady breath. “I know you’ll protect us, Ultima. Let me protect you back by being there when it gets hard.”',
      serenity:'Serenity walks at his pace, calm and clear. “If this road asks you to carry more than one person can, remember I’m right here to share it.”',
      ishizu:'Ishizu closes her tablet. “I have seen many futures with you absent from them. I am coming so I can witness this one with my own eyes.”',
      whimsy:'Whimsy dims her glow to a warm steady light. “No stage, no audience—just me beside you when the world gets strange. Lead on.”',
      necrova:'Necrova draws her cloak close. “I have kept watch at endings. Today I walk toward a beginning with you.”',
      sienna:'Sienna marks a fresh line on her map. “I’m drawing this road ourselves. Wherever it ends, I want my hand in yours.”',
      maren:'Maren sets down her watch lantern and takes his arm. “The vigil can wait. This is the path I choose to walk with you.”',
      vesper:'Vesper smiles into the rising wind. “If the world is ending, I want to be in the front row beside you. Let’s go.”',
      rebecca:'Rebecca closes her audit ledger. “The probability of surviving what comes next is much better with both of us in the room. I’m coming.”',
      vivian:'Vivian sets her strategy notes aside. “I planned for every bracket except this one. Whatever the finale holds, we face it together.”',
      darkMagicianGirl:'Dark Magician Girl’s glow brightens. “If a shadow wants to steal souls, it will have to get through both of us. I choose to stand with you.”'
    },
    vow:{
      mira:'Mira presses her forehead to his. “Whatever name the darkness calls you, I will know the person who chose me. Come back to our table.”',
      ivy:'Ivy squeezes his hand. “Win or lose, you still have a shop and a home waiting. Don’t trade yourself for one more victory.”',
      mai:'Mai catches his gaze, unflinching. “Play the whole hand, Ultima—but don’t let the shadow play you. I’ll be right here when it ends.”',
      tea:'Téa’s voice trembles only once. “Promise me you’ll come back to us as yourself. That is the only vow I need.”',
      serenity:'Serenity smiles softly. “You don’t have to be fearless for me. You only have to come back, and tell me the truth afterward.”',
      ishizu:'Ishizu lays her palm over his. “No vision binds your choice. I will hold you to the person you choose to be, not the power you carry.”',
      whimsy:'Whimsy’s ink settles warm and still. “Even if the last card is dark, you are still you. I’ll say your name until you hear it.”',
      necrova:'Necrova’s voice is steady as stone. “Return to the lamp at our window. I will keep it burning until you do.”',
      sienna:'Sienna traces his palm once. “There is always another line on the map. Choose the one that brings you home to me.”',
      maren:'Maren nods once. “Go with a steady heart. I will keep the harbor watch until you stand beside me again.”',
      vesper:'Vesper grins, softer than usual. “The wind always turns. I’ll be waiting on the shore when it brings you back.”',
      rebecca:'Rebecca meets his eyes without looking away. “No odds are worth losing you. Bring yourself back, and we will balance the rest together.”',
      vivian:'Vivian’s composure softens. “You are not a strategy to be spent. Come back to me, whole and chosen.”',
      darkMagicianGirl:'Dark Magician Girl holds his hand in a glow like sunrise. “Magic can protect a soul only when the soul wants to stay. I’ll remind you of that until the last turn.”'
    },
    sunset:{
      mira:'Mira waits at the harbor rail with Yugi, watching the gold fade across the water. She slips her hand into Ultima’s. “Every road came back here. I’m so glad we chose each other.”',
      ivy:'Ivy raises a cup beside Yugi and the harbor circle. “To the duelist who came home,” she says, then whispers, “and to the one who kept his heart.”',
      mai:'Mai stands between Ultima and the railing, wind lifting her hair. “You made it,” she says with a small, fierce smile. “And you’re still you. That’s the real win.”',
      tea:'Téa hugs Ultima with tears she does not bother hiding. “You kept your promise,” she says. “Yugi’s got his friend back, and I’ve got mine.”',
      serenity:'Serenity rests a hand on Ultima’s shoulder beside Yugi. “I’m proud of you—not for the victory, but for the way you kept choosing kindness when it cost you.”',
      ishizu:'Ishizu watches the sunset beside them. “No tablet foretold this exact evening,” she says. “I am glad we wrote it together.”',
      whimsy:'Whimsy sits on the rail in a drift of warm ink-light. “Look at them all,” she murmurs. “No performance. Just friends, and home.”',
      necrova:'Necrova stands quiet at the edge of the lantern light. “The valley is still, and you are here. That is enough,” she says, smiling.',
      sienna:'Sienna draws one last line on her map at the harbor’s edge. “Home,” she says, and looks up at Ultima and Yugi beneath the fading sky.',
      maren:'Maren sets her lantern down between them. “The watch is shared now,” she says. “It is a good evening to come home to.”',
      vesper:'Vesper lifts her glass toward the harbor sunset. “Best championship I ever watched,” she says. “And I got to stand beside the winner.”',
      rebecca:'Rebecca closes her ledger at the rail. “Final tally: you kept your soul, Yugi kept his friend, and I kept the person I love. That balances.”',
      vivian:'Vivian watches the harbor lights come on beside Yugi. “No banners, no legacy to guard,” she says softly. “Just this. I could love this.”',
      darkMagicianGirl:'Dark Magician Girl’s glow mingles with the last gold of sunset. “I was summoned from a card, but this moment is mine to keep,” she says, taking Ultima’s hand.'
    }
  };
  const wifeFinaleVoice = kind => {
    const id = state.house.spouse;
    return id ? (WIFE_FINALE_VOICE[kind]?.[id] || '') : '';
  };
  const CROSSROADS_TITLE = 'MORAL CROSSROADS • EVERY OPTION CARRIES A COST';

  Object.assign(STORY_EVENTS, {
    // ---------------- ARC 3 • VIRTUAL WORLD SIEGE ----------------
    virtualSiegeBegins: {
      id:'virtualSiegeBegins', kicker:'ARC 3 • VIRTUAL WORLD SIEGE', glyph:'▣', location:'Crescent Harbor • Digital Fortress',
      title:'The Firewall Closes', arcTier:3,
      objective:'Stand with Yugi when the Big Five’s simulation seals Crescent Harbor, and choose how to protect Tea and Serenity.',
      unlockText:'Complete the Book of Unkept Promises epilogue first.',
      unlock:()=>!!state.story.morningAfter,
      isDone:()=>!!state.story.virtualSiegeBegins,
      complete:()=>{ state.story.virtualSiegeBegins = true; },
      rewards:{coins:160, chips:2, reputation:1},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'A sky made of code',
          text:`The harbor morning flickers once, like a card turned too quickly in the light. Then the gulls freeze mid-wing and the water turns to clean, silent geometry.\n\n“Ultima!” Yugi’s voice cuts through the stillness. He is already pulling the Puzzle free. “It’s the Big Five. They built a fortress around the island—some kind of simulation—and they locked Tea and Serenity in the inner wing.”`},
        {speaker:'Rebecca Hawkins', glyph:'▣', title:'The analyst’s warning',
          text:`Rebecca's tablet is the only thing still moving. “Their system feeds on duel energy. Every match inside the firewall gives it more of our memories to copy. If we slam the wrong gate, we seal Tea and Serenity in with the copies.”\n\nAcross the square, Tea's voice echoes from a sealed corridor: “Ultima! Don't let them make you choose between us and the tournament!”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Ultima', glyph:'✵', title:'Crossroads • the first gate',
          crossroads:true,
          text:`Two routes glow ahead. The safe route routes power away from the inner wing and buys time—but leaves the corporate archive untouched. The direct route cuts straight through the Big Five's main server, risking a backlash on Tea and Serenity if Ultima mistimes a single attack.`,
          choices:[
            {key:'shield', tone:'good', permanent:true, majorKey:'Virtual Firewall', label:'GOOD • DIVERT POWER TO THE INNER WING', quote:'“Tea and Serenity come first. The archive can wait.”',
              detail:'Permanent choice: protect the trapped friends at the cost of 120 Duel Coins in emergency repairs and +2 Reputation.',
              apply:()=>{ state.money = Math.max(0, state.money - 120); state.reputation += 2; state.morality += 1; },
              reply:`Ultima throws his deck into the relief current. Tea and Serenity are pulled clear as the corridor dissolves behind them. The cost is immediate: 120 duel coins in burned-out harbor relays. Yugi grips his shoulder. “You could have gone straight for the server,” he says quietly. “You didn't. That's why I trust you.”`},
            {key:'server', tone:'neutral', permanent:true, majorKey:'Virtual Firewall', label:'PRAGMATIC • CUT THE MAIN SERVER AND TRUST THE TIMING', quote:'“End the siege at its source. We move fast enough to keep them safe.”',
              detail:'Permanent choice: damage the Big Five network immediately; Tea and Serenity take a scare, and Ultima gains 180 Duel Coins in salvaged circuit prizes but −1 Reputation.',
              apply:()=>{ state.money += 180; state.reputation -= 1; },
              reply:`The main server fractures in a shower of blue light. Tea and Serenity are shaken but alive when the dust clears. Rebecca stares at the salvaged credits in Ultima's hand. “Efficient,” she says. “I just wish you hadn't made them a variable in the equation.”`},
            {key:'override', tone:'bad', permanent:true, majorKey:'Virtual Firewall', label:'DARK • SEIZE THE FIREWALL CODE FOR YOURSELF', quote:'“If they built a cage, I can own the keys.”',
              detail:'Permanent choice: take control of the simulation’s master key. +250 Duel Coins and a forbidden card; −3 Reputation, −1 Morality, and Tea and Serenity are left in the inner wing until the next breach.',
              apply:()=>{ state.money += 250; state.reputation -= 3; state.morality -= 1; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`Ultima copies the master key into his own deck before the firewall collapses. Tea's voice goes quiet on the other side of the glass. Yugi turns on him, and for the first time there is no warmth in his eyes. “That wasn't strategy, Ultima. That was leverage on people who trust you.”`}
          ]}
      ],
      end:{title:'Inside the Digital Fortress', text:'The Big Five’s simulation has claimed Crescent Harbor. Tea and Serenity are still inside its geometry, and Ultima’s first crossroads has already been recorded in the Journal.'},
      log:'Ultima entered the Big Five’s Virtual World Siege and chose how to answer the first firewall crossroads.'
    },
    virtualDuelists: {
      id:'virtualDuelists', kicker:'ARC 3 • VIRTUAL WORLD SIEGE', glyph:'⚔', location:'The Data Causeway',
      title:'Ghosts in the Circuit', arcTier:3,
      objective:'Fight through the Big Five’s virtual duelists to reach the people trapped inside the fortress.',
      unlockText:'Enter the Virtual World Siege first.',
      unlock:()=>!!state.story.virtualSiegeBegins,
      isDone:()=>!!state.story.virtualDuelists,
      complete:()=>{ state.story.virtualDuelists = true; },
      rewards:{coins:180, chips:2, card:24},
      duel:{name:'Siege Vanguard', title:'Big Five Virtual Duelist', theme:'rare', passive:{name:'Packet Surge', type:'energy', value:1, desc:'Gains +1 energy every turn.'}},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'Fighting beside a friend',
          text:`The causeway assembles itself out of card frames and half-remembered harbor streets. Virtual duelists step from the floor with the faces of people Ultima has beaten—except their eyes are empty, and every deck is tuned to exploit his habits.\n\n“Stay near me,” Yugi says, raising his own disk. “They're reading our patterns from the old matches. Let's give them something they've never seen.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Tea Gardner', glyph:'✧', title:'A voice through the static',
          text:`“Ultima! Serenity's with me!” Tea's voice breaks through a wall of blue static. “They're offering to let us go if you forfeit the next bracket. Don't you dare—but don't get hurt either!”\n\nSerenity's steadier tone follows: “We can hold on. Make the choice you can live with, not the one that looks easiest.”`,
          choices:[
            {key:'hold', tone:'good', permanent:true, majorKey:'Causeway Sacrifice', label:'SACRIFICE THE BRACKET • KEEP THE WALL STANDING', quote:'“I forfeit the exhibition points rather than let the firewall collapse on them.”',
              detail:'Permanent sacrifice: −60 Duel Coins in forfeited entry fees, +2 Reputation, and Tea and Serenity reach the safe node.',
              apply:()=>{ state.money = Math.max(0,state.money-60); state.reputation += 2; state.morality += 1; },
              reply:`Ultima folds his entry chip back across the table. The causeway holds. Tea and Serenity step onto the safe node together, and Yugi lets out a breath he had been holding. “You gave up a bracket for us,” Tea says. “I'll never forget it.”`},
            {key:'force', tone:'bad', permanent:true, majorKey:'Causeway Sacrifice', label:'USE FORBIDDEN SHADOW POWER • BREAK THE WALL', quote:'“If they put innocents in the crossfire, I’ll use the dark to drag them out.”',
              detail:'Permanent dark consequence: +220 Duel Coins and Sealed Apocrypha, −3 Reputation, −1 Morality. The rescued friends are shaken by what Ultima became for one turn.',
              apply:()=>{ state.money += 220; state.reputation -= 3; state.morality -= 1; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`A card Ultima swore he would never play tears the wall open. Tea and Serenity are safe, but Tea does not cheer. She looks at the blackened edge of his sleeve and says, very softly, “Ultima... that wasn't a shadow trick. That was you choosing how far you'd go.”`}
          ]},
        {speaker:'Rebecca Hawkins', glyph:'▣', title:'The trail to the architects',
          text:`“Their duelists are copies of real people,” Rebecca says, swiping through the code. “Every loss here is a real person's confidence fed into the Big Five's model. Beat this Vanguard and we get the archive coordinates.”`}
      ],
      end:{title:'The Causeway Broken', text:'Ultima and Yugi break the virtual vanguard. The Big Five’s corporate archive is now within reach, and the cost of the crossroads is remembered.'},
      log:'Ultima fought the Virtual World Siege’s duelists alongside Yugi and made a costly choice to protect Tea and Serenity.'
    },
    bigFiveConspiracy: {
      id:'bigFiveConspiracy', kicker:'ARC 3 • VIRTUAL WORLD SIEGE', glyph:'▤', location:'The Corporate Archive',
      title:'The Men Behind the Firewall', arcTier:3,
      objective:'Confront the Big Five’s director and expose the conspiracy that turned Crescent Harbor into a simulation.',
      unlockText:'Break through the virtual duelists first.',
      unlock:()=>!!state.story.virtualDuelists,
      isDone:()=>!!state.story.bigFiveConspiracy,
      complete:()=>{ state.story.bigFiveConspiracy = true; },
      rewards:{coins:220, chips:2, card:36},
      duel:{name:'Big Five Director', title:'Architect of the Siege', theme:'crown', passive:{name:'Boardroom Control', type:'lp', value:500, desc:'Starts with +500 LP.'}},
      beats:[
        {speaker:'Rebecca Hawkins', glyph:'▣', title:'Numbers with names',
          text:`The archive is a glass room stacked with signed contracts. Rebecca pulls one free and reads the names aloud: shopkeepers, harbor duelists, children whose decks were copied without consent.\n\n“They didn't just build a tournament,” she says. “They monetized every promise anyone ever made on this island. I helped write the first model. I have to carry that.”\n\n${wifeFinaleVoice('vow')}`},
        {speaker:'Big Five Director', glyph:'♛', title:'A polite threat',
          text:`The Director does not rise. “Mr. Ultima, you are the first variable we could not predict. We offered safety through structure. You keep choosing people over systems, which is terribly expensive.” He lays a deck on the glass. “Duel me, and I will release the island. Or take the ledger and rule the firewall yourself.”`,
          choices:[
            {key:'expose', tone:'good', permanent:true, majorKey:'Big Five Ledger', label:'EXPOSE THE FULL LEDGER • NO SECRETS KEPT', quote:'“Every name goes back to its owner, including mine.”',
              detail:'Permanent choice: publish the whole conspiracy. +2 Reputation, +1 Morality, −100 Duel Coins in legal costs; Rebecca trusts Ultima completely.',
              apply:()=>{ state.money = Math.max(0,state.money-100); state.reputation += 2; state.morality += 1; },
              reply:`Ultima transmits the entire ledger to every screen in the harbor. The Director's composure finally cracks. Rebecca takes a long breath and offers her hand. “You could have sold it,” she says. “You didn't. Thank you for letting the numbers tell the truth.”`},
            {key:'bargain', tone:'neutral', permanent:true, majorKey:'Big Five Ledger', label:'TRADE THE NAMES FOR A CLEAN EXIT', quote:'“Release the island and I’ll bury the part that doesn’t concern me.”',
              detail:'Permanent choice: secure the harbor’s release and +300 Duel Coins from a quiet settlement; −2 Reputation as the victims’ records remain sealed.',
              apply:()=>{ state.money += 300; state.reputation -= 2; },
              reply:`The firewall opens. The harbor is safe, and 300 duel coins land in Ultima's account with no receipt anyone will show him. Rebecca does not argue. She only copies the names she can before the files lock, and leaves the rest in the dark.`}
          ]},
        {speaker:'Yugi Muto', glyph:'♟', title:'The duel that decides the gate',
          text:`The Director slides his deck forward. “Then let the old game decide who owns the keys.”\n\nYugi steps beside Ultima. “You take the first half,” he says. “I'll cover you when they try to rewrite the rules. Whatever you decide about that ledger, I'll stand by you—but I'll also ask you what kind of person you want to be when the screens go dark.”`}
      ],
      end:{title:'The Conspiracy Laid Bare', text:'The Big Five’s simulation is exposed and its director answered. Rebecca’s audit and Ultima’s choice are now permanent parts of the saga.'},
      log:'Ultima confronted the Big Five Director, uncovered the corporate conspiracy, and chose what to do with the captured records.'
    },
    virtualBreakout: {
      id:'virtualBreakout', kicker:'ARC 3 • VIRTUAL WORLD SIEGE', glyph:'✦', location:'The Firewall Core',
      title:'Breaking the Signal', arcTier:3,
      objective:'Shatter the last firewall and bring everyone home from the Virtual World Siege.',
      unlockText:'Expose the Big Five conspiracy first.',
      unlock:()=>!!state.story.bigFiveConspiracy,
      isDone:()=>!!state.story.virtualBreakout,
      complete:()=>{ state.story.virtualBreakout = true; },
      rewards:{coins:260, chips:2, reputation:2, gift:'charm'},
      duel:{name:'Firewall Sovereign', title:'The Last Gatekeeper', theme:'magic', passive:{name:'Adaptive Logic', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}},
      beats:[
        {speaker:'Serenity Wheeler', glyph:'♡', title:'The ones who waited',
          text:`Serenity and Tea stand together at the core, both steady in the blue light. “We're not asking you to be invincible,” Serenity says. “We're asking you to come out with us. Whatever the last gate costs, don't pay more of yourself than you can carry home.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Ultima', glyph:'✵', title:'One last lock',
          text:`The Firewall Sovereign draws a deck made of everyone's copied turns. Every card it plays is something Ultima has done before—including the choices he regrets.\n\n“It only knows who you were,” Yugi says. “Beat it with who you choose to be now.”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'Out of the screen',
          text:`The last card falls. The harbor's sky returns in a rush of salt air and gull calls. Tea hugs Serenity first, then Yugi, then Ultima—holding on a moment longer than usual.\n\n“We're home,” Yugi says, smiling though his hands still shake. “And something else is waking under the water. I can feel it through the Puzzle.”`}
      ],
      end:{title:'Arc 3 Complete • Siege Broken', text:'Crescent Harbor is free of the Big Five’s simulation. Star Chip rewards and Duel Coin payouts scale into Arc 4 as ancient leviathans stir beneath the sea.'},
      log:'Ultima shattered the final firewall and ended the Virtual World Siege alongside Yugi, Tea, Serenity, and Rebecca.'
    },
    // ---------------- ARC 4 • WAKING THE DRAGONS ----------------
    dragonsAwaken: {
      id:'dragonsAwaken', kicker:'ARC 4 • WAKING THE DRAGONS', glyph:'♨', location:'Crescent Harbor • Black Tide',
      title:'The Cursed Dark Seal', arcTier:4,
      objective:'Answer the awakening of ancient leviathans and investigate the cursed Dark Seal card stealing souls.',
      unlockText:'End the Virtual World Siege first.',
      unlock:()=>!!state.story.virtualBreakout,
      isDone:()=>!!state.story.dragonsAwaken,
      complete:()=>{ state.story.dragonsAwaken = true; },
      rewards:{coins:240, chips:3, reputation:1},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'A seal under the sea',
          text:`The tide draws back from Crescent Harbor without a sound. In the wet sand lies a black card edged in gold: the Dark Seal. Around it, three leviathan shadows rise, and the lanterns along the pier go out one by one.\n\n“Grandpa says that card was buried before the first game shop opened,” Yugi says. “It doesn't take lives. It takes the part of a person that still wants to play.”`},
        {speaker:'Dark Magician Girl', glyph:'✩', title:'A spirit steps forward',
          text:`A glow gathers beside Yugi's deck and takes the shape of a young spellcaster with bright eyes and a fearless smile.\n\n“I'm not just a card in your binder,” Dark Magician Girl says, looking straight at Ultima. “The seal is stealing souls—mine included, if I let it. I choose to fight beside you. Not because I was summoned. Because I want to.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Ishizu Ishtar', glyph:'☥', title:'A vision with a price',
          text:`Ishizu holds a worn tablet against the wind. “I saw three ways this ends. In one, we break the seal and lose a relic to the sea. In another, we spare the seal and bargain with the leviathans. In the third, someone else pays the price while we pretend we didn't choose.”\n\nShe looks directly at Ultima. “Visions are warnings, not orders. Tell me which future you will own.”`}
      ],
      end:{title:'The Dark Seal Awakens', text:'The leviathans have surfaced and Dark Magician Girl has manifested as an independent ally. The next chapters determine what Ultima is willing to sacrifice.'},
      log:'Ultima answered the awakening of the leviathans and met the manifested Dark Magician Girl beside Yugi and Ishizu.'
    },
    rescueFallenAllies: {
      id:'rescueFallenAllies', kicker:'ARC 4 • WAKING THE DRAGONS', glyph:'⚔', location:'The Drowned Causeway',
      title:'Souls Beneath the Seal', arcTier:4,
      objective:'Rescue duelists whose souls were taken by the Dark Seal, and decide what to do with the cursed card.',
      unlockText:'Witness the awakening of the leviathans first.',
      unlock:()=>!!state.story.dragonsAwaken,
      isDone:()=>!!state.story.rescueFallenAllies,
      complete:()=>{ state.story.rescueFallenAllies = true; },
      rewards:{coins:280, chips:3, card:30},
      duel:{name:'Shadow Leviathan', title:'Beast of the Dark Seal', theme:'dragon', passive:{name:'Abyssal Hunger', type:'atk', value:200, desc:'All monsters gain +200 ATK.'}},
      beats:[
        {speaker:'Tea Gardner', glyph:'✧', title:'Names on the water',
          text:`Faces appear in the black water: duelists who vanished from the docks, friends of shopkeepers, a child who once lost a match to Ultima at the pier. Their eyes are open, but they do not blink.\n\n“They're still in there,” Tea says, her voice tight. “Please, Ultima. Don't let the seal keep them.”\n\n${wifeFinaleVoice('vow')}`},
        {speaker:'Ultima', glyph:'✵', title:'Moral Crossroads • the cursed card',
          crossroads:true,
          text:`The Shadow Leviathan coils around the Dark Seal. Ishizu's tablet shows the cost plainly: burning the seal frees every stolen soul, but the backlash will crack one of Ultima's Millennium relics and drain 200 Duel Coins in repairs. Keeping the seal intact gives Ultima a weapon against the coming shadow—and leaves the captured souls bound a little longer.`,
          choices:[
            {key:'burn', tone:'good', permanent:true, majorKey:'Dark Seal', label:'BURN THE DARK SEAL • FREE EVERY SOUL', quote:'“No victory is worth another person’s soul.”',
              detail:'Permanent sacrifice: −200 Duel Coins in relic repairs, +2 Morality and +2 Reputation, and the Dark Seal is destroyed.',
              apply:()=>{ state.money = Math.max(0,state.money-200); state.reputation += 2; state.morality += 2; },
              reply:`Ultima drives the sealed card into the leviathan's heart. The water lights with a hundred returning faces. One of his relics dims for a day and 200 duel coins go to Sol's repair fund, but Tea takes his hand and says, “You gave up something real for strangers. That's who you are.”`},
            {key:'keep', tone:'bad', permanent:true, majorKey:'Dark Seal', label:'KEEP THE DARK SEAL • USE ITS POWER FIRST', quote:'“I’ll free them when I know the thing that took them can’t rise again.”',
              detail:'Permanent dark consequence: +350 Duel Coins and Sealed Apocrypha, −3 Reputation, −1 Morality; the rescued souls remain half-bound until the barrier falls.',
              apply:()=>{ state.money += 350; state.reputation -= 3; state.morality -= 1; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`Ultima pockets the black card after the duel. The souls return, but dimly, as if standing behind glass. Ishizu does not plead. She only says, “Power taken in haste always writes a debt in someone else's hand.” Yugi goes quiet beside her.`}
          ]},
        {speaker:'Dark Magician Girl', glyph:'✩', title:'A spirit’s resolve',
          text:`“I know what it is to be treated as something to be used,” Dark Magician Girl says. “Don't let the seal make you forget that people are not tools.” Her magic flares like dawn over the causeway.`}
      ],
      end:{title:'The Causeway Answered', text:'The fallen allies have been fought for, and Ultima’s choice regarding the Dark Seal is permanently recorded.'},
      log:'Ultima battled the Shadow Leviathan to rescue souls stolen by the Dark Seal and chose whether to burn or keep the cursed card.'
    },
    legendaryDragons: {
      id:'legendaryDragons', kicker:'ARC 4 • WAKING THE DRAGONS', glyph:'♛', location:'Star Shrine • Dragon Watch',
      title:'The Legendary Dragons', arcTier:4,
      objective:'Rally Yugi and the Legendary Dragons to break the leviathans’ hold before the shadow barrier rises.',
      unlockText:'Answer the souls beneath the Dark Seal first.',
      unlock:()=>!!state.story.rescueFallenAllies,
      isDone:()=>!!state.story.legendaryDragons,
      complete:()=>{ state.story.legendaryDragons = true; },
      rewards:{coins:320, chips:3, reputation:1},
      duel:{name:'Dark Seal Warden', title:'Keeper of the Abyssal Gate', theme:'tide', passive:{name:'Tidal Ward', type:'shield', value:1, desc:'Starts each duel with a damage shield.'}},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'Three dragons answer',
          text:`At the Star Shrine, Yugi lays three legendary cards beside the seven relics. Blue-Eyes, Red-Eyes, and the ancient dragons of the tide answer with a light that turns the dark water silver.\n\n“They don't belong to me,” Yugi says. “They answer because we asked, not because we commanded. That's the difference between a duelist and a keeper of cages.”`},
        {speaker:'Dark Magician Girl', glyph:'✩', title:'Beside the legendary ones',
          text:`“I used to think I had to stand in someone's shadow to matter,” she says, stepping onto the shrine steps. “Today I stand beside them—and beside you—as myself.”\n\n${wifeFinaleVoice('vow')}`},
        {speaker:'Ishizu Ishtar', glyph:'☥', title:'The barrier takes shape',
          text:`“The gate is opening,” Ishizu says. “Beyond it is the shadow barrier that has held these beasts for centuries. If we break it carelessly, the sea will remember our names for the wrong reasons.”`}
      ],
      end:{title:'The Dragons Rise', text:'Yugi, Ultima, and the Legendary Dragons stand ready at the barrier. Arc 4’s final confrontation is open.'},
      log:'Ultima rallied Yugi and the Legendary Dragons at the Star Shrine against the Dark Seal Warden.'
    },
    breakShadowBarrier: {
      id:'breakShadowBarrier', kicker:'ARC 4 • WAKING THE DRAGONS', glyph:'✶', location:'Dark Ruins • Shadow Barrier',
      title:'Break the Shadow Barrier', arcTier:4,
      objective:'Defeat the barrier’s guardian and end the Waking the Dragons arc.',
      unlockText:'Rally the Legendary Dragons first.',
      unlock:()=>!!state.story.legendaryDragons,
      isDone:()=>!!state.story.breakShadowBarrier,
      complete:()=>{ state.story.breakShadowBarrier = true; },
      rewards:{coins:360, chips:3, reputation:2, card:41},
      duel:{name:'The Shadow Barrier', title:'Living Wall of the Abyss', theme:'crown', passive:{name:'Enduring Dark', type:'lp', value:700, desc:'Starts with +700 LP.'}},
      beats:[
        {speaker:'Ultima', glyph:'✵', title:'What the barrier remembers',
          text:`The barrier is not a spell. It is a wall of every duel anyone ever played in fear and called “necessary.” It speaks in voices Ultima recognizes—including his own.\n\n“You have used the dark yourself,” it murmurs. “Why should the island trust the hand that held the seal?”`},
        {speaker:'Yugi Muto', glyph:'♟', title:'An answer from a friend',
          text:`Yugi steps forward before Ultima can speak. “Because he put it down,” he says. “Because he keeps choosing to be someone we can look in the eye. That's not purity. That's friendship, and it's harder.”\n\nHe offers Ultima a fist bump. “Finish this with me?”`},
        {speaker:'Starfall Isles', glyph:'✦', title:'The sea goes quiet',
          text:`The last dragon cry splits the barrier. The leviathans sink back into deep water, and the harbor lanterns come on one by one. Far beyond the horizon, an unfamiliar fleet of championship banners appears on the tide—the international exhibition has arrived.`}
      ],
      end:{title:'Arc 4 Complete • The Barrier Broken', text:'The shadow barrier is broken and the souls are free. Crescent Harbor now prepares for the Grand Championship, with higher stakes and stronger opponents.'},
      log:'Ultima broke the Shadow Barrier alongside Yugi and the Legendary Dragons, ending the Waking the Dragons arc.'
    },
    // ---------------- ARC 5 • GRAND CHAMPIONSHIP ----------------
    grandChampionship: {
      id:'grandChampionship', kicker:'ARC 5 • GRAND CHAMPIONSHIP', glyph:'♛', location:'Crescent Harbor • International Exhibition',
      title:'The World Comes to Harbor', arcTier:5,
      objective:'Compete in the international exhibition tournament in Crescent Harbor alongside Yugi against elite global duelists.',
      unlockText:'Break the Shadow Barrier first.',
      unlock:()=>!!state.story.breakShadowBarrier,
      isDone:()=>!!state.story.grandChampionship,
      complete:()=>{ state.story.grandChampionship = true; },
      rewards:{coins:340, chips:4, reputation:1},
      beats:[
        {speaker:'Vivian Wong', glyph:'❖', title:'The exhibition table',
          text:`Banners from a dozen countries snap above the harbor square. Vivian Wong checks the bracket with a steady hand and a shadow in her eyes.\n\n“My sister's name is on the founding plaque,” she says. “I spent years making sure nobody could tarnish it. Then somebody started moving matches off the official ledger. I need to know who.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Yugi Muto', glyph:'♟', title:'A showcase with old friends',
          text:`Yugi grins at the crowd. “Remember when the biggest thing on this island was the Rookie Cup?” He taps his deck. “Now the whole world is watching Crescent Harbor. We play our game—the same one we played at that little table after Grandpa came home.”`},
        {speaker:'Tournament Steward', glyph:'♜', title:'Higher stakes',
          text:`“Elite decks, larger purses, and more Star Chips than any previous circuit,” the Steward announces. “But understand this: the exhibition has already drawn a saboteur. Every match is a test of character as much as cards.”`}
      ],
      end:{title:'The Grand Championship Opens', text:'The international exhibition is underway in Crescent Harbor. Star Chip rewards and Duel Coin payouts have scaled to Arc 5 levels.'},
      log:'Ultima entered the international Grand Championship in Crescent Harbor alongside Yugi and Vivian Wong.'
    },
    sabotagePlot: {
      id:'sabotagePlot', kicker:'ARC 5 • GRAND CHAMPIONSHIP', glyph:'☠', location:'Exhibition Service Tunnels',
      title:'The Sabotage Plot', arcTier:5,
      objective:'Uncover who is sabotaging the championship and choose between exposing the plot and protecting the harbor’s title.',
      unlockText:'Open the Grand Championship first.',
      unlock:()=>!!state.story.grandChampionship,
      isDone:()=>!!state.story.sabotagePlot,
      complete:()=>{ state.story.sabotagePlot = true; },
      rewards:{coins:380, chips:4, card:25},
      duel:{name:'The Saboteur', title:'Hired Hand of the Old Syndicate', theme:'rare', passive:{name:'Dirty Draw', type:'energy', value:1, desc:'Gains +1 energy every turn.'}},
      beats:[
        {speaker:'Vivian Wong', glyph:'❖', title:'A ledger with two columns',
          text:`Vivian's notes show altered deck seals, bribed judges, and a memo naming the Harbor Oath as “an ideal target for destabilization.”\n\n“They want to prove that friendship makes duelists weak,” she says. “If I expose this publicly, my sister's name goes through the mud with theirs. If I stay quiet, they keep using the championship.”`},
        {speaker:'Ultima', glyph:'✵', title:'Moral Crossroads • the public good',
          crossroads:true,
          text:`The saboteur is cornered with proof in hand. Vivian waits for Ultima's answer. Every path costs something: exposure costs her family's reputation and forfeits Ultima's showcase seed; silence buys a clean championship and a fat purse, but the syndicate walks away with its leverage intact.`,
          choices:[
            {key:'expose', tone:'good', permanent:true, majorKey:'Championship Sabotage', label:'EXPOSE EVERYTHING • FORFEIT THE SHOWCASE SEED', quote:'“A clean title isn’t worth a dirty harbor.”',
              detail:'Permanent sacrifice: −150 Duel Coins in forfeited sponsorship, +2 Reputation, +1 Morality, and Vivian’s trust.',
              apply:()=>{ state.money = Math.max(0,state.money-150); state.reputation += 2; state.morality += 1; },
              reply:`Ultima hands the ledger to the Steward and steps down from the seeded bracket. The crowd boos, then falls quiet as the evidence appears on every screen. Vivian's family name takes a week of ugly headlines—and survives it. “You gave up your seat for the truth,” she says. “I won't forget that.”`},
            {key:'silence', tone:'bad', permanent:true, majorKey:'Championship Sabotage', label:'BURY THE PROOF • KEEP THE TITLE AND THE PURSE', quote:'“One clean win buys us more leverage than a scandal.”',
              detail:'Permanent dark consequence: +400 Duel Coins, −3 Reputation, −1 Morality; the syndicate keeps its hold over the exhibition.',
              apply:()=>{ state.money += 400; state.reputation -= 3; state.morality -= 1; },
              reply:`The papers print a tidy victory. Ultima's purse is generous. Vivian signs the settlement without looking at him, and Yugi asks the question that hangs in the air: “Was that the duelist you wanted them to remember?”`}
          ]},
        {speaker:'The Saboteur', glyph:'☠', title:'Cards under the table',
          text:`“You think this is about cards?” the Saboteur spits. “It's about who gets to decide which friendships are worth protecting.” He draws a deck striped with old Rare Hunter marks. “Let's see what your friends think when you lose.”`}
      ],
      end:{title:'The Plot Uncovered', text:'The championship sabotage has been answered, and Ultima’s choice will shape how the harbor remembers the exhibition.'},
      log:'Ultima uncovered the Grand Championship sabotage with Vivian Wong and chose truth or silence at a real cost.'
    },
    showcaseWithYugi: {
      id:'showcaseWithYugi', kicker:'ARC 5 • GRAND CHAMPIONSHIP', glyph:'✦', location:'Harbor Arena • Final Showcase',
      title:'Side by Side with Yugi', arcTier:5,
      objective:'Face the elite global champion in the high-stakes showcase match beside Yugi and close the Grand Championship.',
      unlockText:'Expose or bury the sabotage plot first.',
      unlock:()=>!!state.story.sabotagePlot,
      isDone:()=>!!state.story.showcaseWithYugi,
      complete:()=>{ state.story.showcaseWithYugi = true; },
      rewards:{coins:420, chips:4, reputation:2, gift:'charm'},
      duel:{name:'Global Champion Kael', title:'Undefeated International Duelist', theme:'crown', passive:{name:'World Stage', type:'atk', value:250, desc:'All monsters gain +250 ATK.'}},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'One table, two friends',
          text:`The arena is full. Kael's deck is flawless, ruthless, and tuned to punish every sentimental play.\n\n“They're waiting for us to make a mistake,” Yugi says, smiling at the noise. “Let's give them a match about trust instead.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Vivian Wong', glyph:'❖', title:'The championship belongs to everyone',
          text:`Vivian watches from the rail with her notes finally closed. “Whatever happens in this match,” she says, “the exhibition is ours again—not the syndicate's, not my family's. Everyone's.”`},
        {speaker:'Starfall Isles', glyph:'✵', title:'The last banner falls',
          text:`When the final card settles, the harbor erupts—not for a trophy alone, but for the friends who stood through firewalls, leviathans, and sabotage. Yugi lifts Ultima's hand beside his own.\n\nThen the Puzzle warms between them. A doorway of golden light opens above the arena, and a much older voice speaks from inside it: “There is one memory left to walk, Yugi. The one where you learn my true name.”`}
      ],
      end:{title:'Arc 5 Complete • Grand Championship', text:'The international exhibition ends in Crescent Harbor. The Millennium Memory World now calls Yugi and Ultima into the final arc.'},
      log:'Ultima dueled the Global Champion beside Yugi, closing the Grand Championship and opening the Millennium Memory World.'
    },
    // ---------------- ARC 6 • DAWN OF THE DUEL & CEREMONIAL BATTLE ----------------
    millenniumMemoryWorld: {
      id:'millenniumMemoryWorld', kicker:'ARC 6 • DAWN OF THE DUEL', glyph:'◈', location:'The Millennium Memory World',
      title:'Where Yugi’s Name Was Written', arcTier:6,
      objective:'Travel into the ancient Millennium Memory World with Yugi and help his spirit uncover his true name.',
      unlockText:'Complete the Grand Championship showcase first.',
      unlock:()=>!!state.story.showcaseWithYugi,
      isDone:()=>!!state.story.millenniumMemoryWorld,
      complete:()=>{ state.story.millenniumMemoryWorld = true; },
      rewards:{coins:400, chips:5, reputation:2},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'A memory older than the harbor',
          text:`The golden doorway opens onto a stone hall lit by seven ancient lamps. Yugi's steps echo twice—once for the boy, once for the spirit who has walked beside him for years.\n\n“I know I'm not just him anymore,” Yugi says quietly. “But I've never known what to call the part of me that remembers a name before Yugi Muto existed.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'The Nameless Pharaoh', glyph:'△', title:'The name behind the Puzzle',
          text:`A figure in royal gold waits at the far end of the hall—not a stranger, and not quite separate from Yugi. “I guarded a name so long that I forgot it was meant to be shared,” the Pharaoh says. “Shadow King Zorc sealed it in the dark so that neither of us could choose who we became.”`},
        {speaker:'Ultima', glyph:'✵', title:'A quiet vow before the last battle',
          text:`Yugi looks at Ultima, steady for the first time in the whole journey. “Whatever my true name turns out to be, I'm still the friend who asked you for help at the harbor square.”\n\n${wifeFinaleVoice('vow')}\n\nBeyond the hall, a black crown rises from the floor. Zorc has come to keep the name buried forever.`}
      ],
      end:{title:'Inside the Memory World', text:'Yugi and Ultima stand before the sealed name and the Shadow King Zorc. The final confrontation awaits.'},
      log:'Ultima entered the Millennium Memory World with Yugi and stood beside him as the Pharaoh’s sealed name was revealed.'
    },
    shadowKingZorc: {
      id:'shadowKingZorc', kicker:'ARC 6 • DAWN OF THE DUEL', glyph:'☠', location:'The Sealed Name • Throne of Shadow',
      title:'Shadow King Zorc', arcTier:6,
      objective:'Battle Shadow King Zorc and decide what price Ultima will pay to free Yugi’s true name.',
      unlockText:'Walk the Millennium Memory World first.',
      unlock:()=>!!state.story.millenniumMemoryWorld,
      isDone:()=>!!state.story.shadowKingZorc,
      complete:()=>{ state.story.shadowKingZorc = true; },
      rewards:{coins:480, chips:5, card:31},
      duel:{name:'Shadow King Zorc', title:'The King Who Buried Names', theme:'crown', passive:{name:'Shadow Dominion', type:'lp', value:1000, desc:'Starts with +1000 LP and +200 ATK.'}},
      beats:[
        {speaker:'Shadow King Zorc', glyph:'☠', title:'A crown of stolen names',
          text:`Zorc's voice is the sound of a thousand locked doors. “A name is a leash. Give me the boy's, and I will leave your little harbor breathing. Keep it, and I take the friend who walked beside you through every siege.”\n\nHis deck deals itself from the stone floor.`},
        {speaker:'Ultima', glyph:'✵', title:'Moral Crossroads • the last dark offer',
          crossroads:true,
          text:`Zorc offers one final bargain: take the Power of the Seal into Ultima's own deck, win the duel effortlessly, and let Yugi's name stay hidden another day—or refuse the power and face Zorc with only the cards and the bond Ultima has earned. Refusing costs 250 Duel Coins in shattered relic casing when the shockwave hits, but keeps the harbor's trust.`,
          choices:[
            {key:'refuse', tone:'good', permanent:true, majorKey:'Zorc’s Bargain', label:'REFUSE THE SEAL • STAND WITH YUGI UNAIDED', quote:'“He is my friend. I don’t need dark power to prove it.”',
              detail:'Permanent choice: −250 Duel Coins in relic repairs, +3 Reputation, +2 Morality, and Yugi’s name is freed.',
              apply:()=>{ state.money = Math.max(0,state.money-250); state.reputation += 3; state.morality += 2; },
              reply:`Ultima pushes the black card back across the stone. “Play the game,” he says. “We'll win it together.” The shockwave cracks the relic casing and costs 250 duel coins to repair, but Yugi's eyes shine through the dust. “You chose me over the easy answer,” he says. “That's the name I wanted to remember.”`},
            {key:'accept', tone:'bad', permanent:true, majorKey:'Zorc’s Bargain', label:'TAKE THE POWER OF THE SEAL • WIN AT ANY COST', quote:'“If darkness is the only language it understands, I’ll speak it.”',
              detail:'Permanent dark consequence: +600 Duel Coins and Sealed Apocrypha, −4 Reputation, −2 Morality. Yugi’s name is freed, but Yugi sees what Ultima became to win.',
              apply:()=>{ state.money += 600; state.reputation -= 4; state.morality -= 2; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`Black power folds into Ultima's hand. Zorc falls in one turn, and the name is freed—but the hall is colder afterward. Yugi does not thank him. “I needed you beside me,” he says at last, “not above me with that thing in your deck.”`}
          ]},
        {speaker:'The Nameless Pharaoh', glyph:'△', title:'The name spoken aloud',
          text:`Zorc's crown breaks. Light pours through the hall, and the ancient voice speaks its true name at last—not as a title to rule, but as a gift freely given to the boy who carried it.\n\nYugi's shoulders shake with relief. “So that's who I was,” he whispers. “And I still get to choose who I am now.”`}
      ],
      end:{title:'The Shadow King Falls', text:'Yugi’s true name is free. One final Ceremonial Duel remains between Yugi and the Pharaoh before the saga closes at the harbor sunset.'},
      log:'Ultima faced Shadow King Zorc with Yugi and chose whether to refuse or take the Seal’s power.'
    },
    dawnOfTheDuel: {
      id:'dawnOfTheDuel', kicker:'ARC 6 • DAWN OF THE DUEL', glyph:'✵', location:'Crescent Harbor • Sunset Overlook',
      title:'Dawn of the Duel & Ceremonial Battle', arcTier:6,
      objective:'Witness the final Ceremonial Duel between Yugi and the Pharaoh, and close the full saga at the harbor sunset.',
      unlockText:'Defeat Shadow King Zorc first.',
      unlock:()=>!!state.story.shadowKingZorc,
      isDone:()=>!!state.story.dawnOfTheDuel,
      complete:()=>{ state.story.dawnOfTheDuel = true; },
      rewards:{coins:600, chips:5, reputation:3, crest:true},
      duel:{name:'The Pharaoh’s Memory', title:'The Final Ceremonial Opponent', theme:'magic', passive:{name:'Eternal Heart', type:'draw', value:1, desc:'Draws 1 extra card at duel start.'}},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'One last duel, as equals',
          text:`The Memory World folds back into Crescent Harbor's sunset. The entire harbor gathers at the overlook: Yugi, Grandpa, Tea, Mai, Joey, Tristan, Serenity, Ishizu, Rebecca, Vivian, Dark Magician Girl, and everyone Ultima has dueled or stood beside.\n\nYugi turns to the Pharaoh's glow and smiles. “One last Ceremonial Duel. Not to decide who owns the name. Just to say thank you.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'The Nameless Pharaoh', glyph:'△', title:'The vow before the first card',
          text:`The Pharaoh lifts the Puzzle. “You asked me once what it means to be a friend,” he says to Ultima. “It means standing close enough to tell the truth when the dark offers an easier road. You did that, again and again.”\n\n${wifeFinaleVoice('vow')}`},
        {speaker:'Ultima', glyph:'✵', title:'The final Ceremonial Duel',
          text:`Yugi and the Pharaoh play the last duel of the saga with every card laid open and no shadow left between them. When the final monster falls, neither calls it a defeat. They simply clasp hands, the gold of the Puzzle warm between them.\n\n${wifeFinaleVoice('sunset')}`},
        {speaker:'Yugi Muto', glyph:'♟', title:'Dawn of the Duel',
          text:`The sun settles into the sea. Yugi raises a cup toward Ultima and the gathered harbor. “To the friend who never let me walk into the dark alone,” he says. “And to the next table, whatever road brings us there.”\n\nA gold-and-teal crest rises from the harbor lights and settles into Ultima's hand: the <b>True Duelist's Crest</b>, witness to every promise kept and every cost paid. The Journal now unlocks New Game+ and full Arc Replay while keeping every coin, card, home, marriage, and memory.`}
      ],
      end:{title:'The Full Saga Complete', text:'Arc 6 is complete. The True Duelist’s Crest is unlocked, along with New Game+ and the Arc Replay selector in the Journal.'},
      log:'Ultima witnessed the final Ceremonial Duel between Yugi and the Pharaoh, closed the saga at the harbor sunset, and earned the True Duelist’s Crest.'
    }
  });

  // ---------------- MILLENNIUM ITEMS DEEP QUESTLINE ----------------
  Object.assign(STORY_EVENTS, {
    ringAndRodTest: {
      id:'ringAndRodTest', kicker:'MILLENNIUM ITEMS • THE RING & THE ROD', glyph:'◎', location:'Crescent Harbor • Shadow Possession',
      title:'The Ring’s Whisper, the Rod’s Reach', arcTier:4,
      objective:'Protect Yugi, Tea, Mai, Serenity, and your chosen partner from the Rod’s mind-control shadow and the Ring’s corrupting whisper.',
      unlockText:'Break the Virtual World Siege first.',
      unlock:()=>!!state.story.virtualBreakout,
      isDone:()=>!!state.story.ringAndRodTest,
      complete:()=>{ state.story.ringAndRodTest = true; },
      rewards:{coins:340, chips:3, reputation:1},
      duel:{name:'Rod’s Possessed Shadow', title:'Mind-Control Vessel of the Millennium Rod', theme:'grave', passive:{name:'Coiled Command', type:'energy', value:1, desc:'Gains +1 energy every turn.'}},
      beats:[
        {speaker:'Yugi Muto', glyph:'♟', title:'Friends behind glass',
          text:`The Millennium Rod's shadow crawls along the harbor square and finds the people Ultima loves first. Tea, Mai, and Serenity stop mid-step, eyes blank, their duel disks turning toward Yugi.\n\nThe Millennium Ring laughs softly at Ultima's belt. “One command and they are yours to command, too. Or you could simply let me take the Rod's place.”\n\n${wifeFinaleVoice('vow')}`},
        {speaker:'Mai Valentine', glyph:'♠', title:'A voice that is not hers',
          crossroads:true,
          text:`Mai's eyes clear for one terrible second. “Ultima... don't answer the Ring. Whatever it offers, don't let it decide who you are.”\n\nThe Rod offers three paths: break its vessel and risk the backlash on the possessed friends, seize the Ring's whisper to out-command it, or trap the shadow inside Ultima's own deck and carry the corruption quietly.`,
          choices:[
            {key:'shatter', tone:'good', permanent:true, majorKey:'Rod & Ring Trial', label:'SHATTER THE VESSEL • TAKE THE BACKLASH YOURSELF', quote:'“Nobody here is a pawn. Break it, and let the cost land on me.”',
              detail:'Permanent sacrifice: −180 Duel Coins in ward repairs, +2 Reputation, +1 Morality; Tea, Mai, and Serenity wake fully free.',
              apply:()=>{ state.money = Math.max(0,state.money-180); state.reputation += 2; state.morality += 1; },
              reply:`Ultima drives the Rod's command back through his own relics. The backlash burns 180 duel coins in shattered wards, but Tea, Mai, and Serenity wake with their own wills intact. Mai grips his wrist. “You took the hit instead of using us. I'm not going to pretend I didn't see that.”`},
            {key:'command', tone:'bad', permanent:true, majorKey:'Rod & Ring Trial', label:'LET THE RING OUT-COMMAND THE ROD', quote:'“If it wants a mind to bend, it can bend mine—not theirs.”',
              detail:'Permanent dark consequence: +300 Duel Coins and Sealed Apocrypha, −3 Reputation, −1 Morality; the Ring’s whisper grows louder in Ultima’s deck.',
              apply:()=>{ state.money += 300; state.reputation -= 3; state.morality -= 1; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`The Ring's shadow coils around the Rod and snaps it like a twig. The friends wake free—and Ultima hears the Ring's voice in every quiet moment afterward. Yugi steps between them. “You saved them,” he says, “and I'm frightened of what it cost you to enjoy it.”`},
            {key:'contain', tone:'neutral', permanent:true, majorKey:'Rod & Ring Trial', label:'CONTAIN THE SHADOW INSIDE YOUR OWN DECK', quote:'“I’ll carry the corruption where no one else has to touch it.”',
              detail:'Permanent choice: no coin gain, +1 Reputation; Ultima keeps the Rod’s sealed echo in his collection, and the Ring remembers his restraint.',
              apply:()=>{ state.reputation += 1; },
              reply:`Ultima seals the possession in a black sleeve and locks it away. His hands shake for a moment afterward, but Yugi does not flinch from him. “You didn't run from it,” Yugi says. “Just don't carry it forever without telling someone.”`}
          ]},
        {speaker:'Ishizu Ishtar', glyph:'☥', title:'The cost of a clean answer',
          text:`Ishizu watches the last shadow dissolve. “The Ring never whispers lies about power,” she says. “It whispers true things about what people would do if no one stopped them. That is why it is dangerous.”`}
      ],
      end:{title:'Possession Answered', text:'The Rod’s mind-control shadow is broken. The Ring’s corrupting whisper remains a test of Ultima’s character across the later arcs.'},
      log:'Ultima protected Yugi, Tea, Mai, Serenity, and his partner from the Rod’s possession and answered the Ring’s whisper.'
    },
    scaleAndKeyTrial: {
      id:'scaleAndKeyTrial', kicker:'MILLENNIUM ITEMS • THE KEY & THE SCALE', glyph:'⚖', location:'Crescent Harbor • Inner Soul Chambers',
      title:'Chambers of the Heart', arcTier:5,
      objective:'Use the Millennium Key and Scale to enter troubled souls, uncover dark secrets, and choose between mercy, exposure, and manipulation.',
      unlockText:'Answer the Rod and Ring trial first.',
      unlock:()=>!!state.story.ringAndRodTest,
      isDone:()=>!!state.story.scaleAndKeyTrial,
      complete:()=>{ state.story.scaleAndKeyTrial = true; },
      rewards:{coins:380, chips:4, reputation:2},
      duel:{name:'The Weighed Heart', title:'Guardian of the Inner Chamber', theme:'crown', passive:{name:'Measured Burden', type:'shield', value:1, desc:'Starts each duel with a damage shield.'}},
      beats:[
        {speaker:'Sol', glyph:'♜', title:'A door no one knows is there',
          text:`The Millennium Key turns in a door that has no frame until it opens. Inside, the Millennium Scale hangs above a quiet room where old grief stands in the shape of a person.\n\n“Most duelists use the Key to take what is locked away,” Sol says. “You're asking whether someone should be let in at all. That's a heavier thing.”`},
        {speaker:'Ultima', glyph:'⚖', title:'Moral Crossroads • mercy, exposure, or leverage',
          crossroads:true,
          text:`The Scale shows three troubled hearts: a Rare Hunter who kept a stolen card to feed a sibling, a watchman who once let a friend drown rather than risk the lamp, and a champion who threw a match to protect her family name. Each secret can be met with mercy, exposed to the harbor, or held as leverage.`,
          choices:[
            {key:'mercy', tone:'good', permanent:true, majorKey:'Soul Chamber Verdict', label:'MERCY • RETURN WHAT WAS STOLEN AND LET THEM KEEP THEIR DIGNITY', quote:'“The Scale weighs what a person chooses next, not only what they once did.”',
              detail:'Permanent choice: −150 Duel Coins in quiet restitution, +3 Reputation, +2 Morality; the harbor trusts Ultima with its locked doors.',
              apply:()=>{ state.money = Math.max(0,state.money-150); state.reputation += 3; state.morality += 2; },
              reply:`Ultima pays the restitution himself and leaves each name unspoken. Sol lowers the Scale. “Mercy without forgetting,” he says. “That's the only kind I've ever trusted.”`},
            {key:'expose', tone:'neutral', permanent:true, majorKey:'Soul Chamber Verdict', label:'EXPOSURE • LET THE HARBOR WEIGH THE TRUTH', quote:'“They made choices in the dark. The people they hurt deserve the light.”',
              detail:'Permanent choice: +1 Reputation, +1 Morality, +120 Duel Coins from the restored Circuit fund; three lives become harbor gossip.',
              apply:()=>{ state.reputation += 1; state.morality += 1; state.money += 120; },
              reply:`The names are read aloud at the square. Some find peace in the truth; others cannot meet anyone's eyes for a week. The Scale rests level, neither approving nor condemning.`},
            {key:'leverage', tone:'bad', permanent:true, majorKey:'Soul Chamber Verdict', label:'MANIPULATION • KEEP THE SECRETS AS KEYS', quote:'“Everyone has a door. Knowing where the locks are is power.”',
              detail:'Permanent dark consequence: +450 Duel Coins, −4 Reputation, −2 Morality; three neighbors now do Ultima’s bidding out of fear.',
              apply:()=>{ state.money += 450; state.reputation -= 4; state.morality -= 2; },
              reply:`Ultima closes the Key and pockets the knowledge. The coins are real. So is the silence that follows him through the square—and the way people stop finishing sentences when Yugi walks beside him.`}
          ]},
        {speaker:'Ishizu Ishtar', glyph:'☥', title:'What the Necklace foresaw',
          text:`Ishizu's Necklace glows cold against her throat. “I saw this chamber in a vision years ago,” she says. “I saw you standing at the Scale with coins in one hand and a friend's secret in the other. I dreaded which hand you would choose.”\n\n${wifeFinaleVoice('vow')}`}
      ],
      end:{title:'The Hearts Weighed', text:'The Millennium Key and Scale have opened the inner chambers. Individual soul-chamber investigations remain available in the Millennium Relics tracker.'},
      log:'Ultima entered the inner soul chambers with the Millennium Key and Scale and chose mercy, exposure, or manipulation.'
    },
    eyeAndNecklace: {
      id:'eyeAndNecklace', kicker:'MILLENNIUM ITEMS • THE EYE & THE NECKLACE', glyph:'◉', location:'Crescent Harbor • Lantern Overlook',
      title:'What the Eye Reads, What the Necklace Mourns', arcTier:6,
      objective:'Face the Millennium Eye reading Ultima’s hidden doubts and Ishizu’s Necklace foreseeing tragedy, and choose what to share with your partner.',
      unlockText:'Weigh the inner chambers first.',
      unlock:()=>!!state.story.scaleAndKeyTrial,
      isDone:()=>!!state.story.eyeAndNecklace,
      complete:()=>{ state.story.eyeAndNecklace = true; },
      rewards:{coins:420, chips:5, reputation:2, gift:'charm'},
      beats:[
        {speaker:'Pegasus Crawford', glyph:'◉', title:'The doubt beneath the deck',
          text:`Pegasus lifts the Millennium Eye and does not even pretend to use it gently. “You think friendship means you are never tempted to take the easy, cruel road,” he says softly. “I see the doubt. It has been there since the first bargain at the square. That doubt is not a flaw, Ultima. It is the only thing that has kept you honest.”`},
        {speaker:'Ishizu Ishtar', glyph:'☥', title:'A tragedy not yet written',
          text:`The Millennium Necklace dims as Ishizu turns from the overlook. “It showed me an evening where you stood alone at the harbor rail with a shadow in your hand and no one willing to call your name,” she says. “Foresight is a warning, not a sentence. You are still free to reach for someone.”\n\n${wifeFinaleVoice('travel')}`},
        {speaker:'Ultima', glyph:'◉', title:'Crossroads • the hidden doubt',
          crossroads:true,
          text:`The Eye has read what Ultima has never said aloud: that some part of him still wonders whether power would have been easier than patience. The Necklace shows how that silence could end. He can share the doubt with his partner and Yugi, bury it behind a cleaner story, or turn it into a weapon against the relics themselves.`,
          choices:[
            {key:'share', tone:'good', permanent:true, majorKey:'Eye & Necklace', label:'SHARE THE DOUBT • LET YOUR PARTNER HOLD IT WITH YOU', quote:'“I’m not spotless. That’s why I need you beside me.”',
              detail:'Permanent choice: +2 Reputation, +2 Morality, +10 Affinity for every trusted heroine; the foreseen tragedy bends away.',
              apply:()=>{ state.reputation += 2; state.morality += 2; for (const h of HEROINE_PROFILES) if (state.heroineBonds[h.id]) state.heroineBonds[h.id].affinity = Math.min(100, state.heroineBonds[h.id].affinity + 10); },
              reply:`Ultima says the hard thing aloud at the overlook. Yugi listens without flinching, and whoever waits beside him takes his hand. “That's the person I chose,” she says. “Not the spotless one—the honest one.” The Necklace's dark future fades like mist off the water.`},
            {key:'hide', tone:'bad', permanent:true, majorKey:'Eye & Necklace', label:'DENY IT • TELL THEM THE EYE LIED', quote:'“Some things are better left behind a closed door.”',
              detail:'Permanent dark consequence: +250 Duel Coins, −2 Reputation, −1 Morality; trusted heroines sense the distance and lose 8 Affinity.',
              apply:()=>{ state.money += 250; state.reputation -= 2; state.morality -= 1; for (const h of HEROINE_PROFILES) if (state.heroineBonds[h.id]) state.heroineBonds[h.id].affinity = Math.max(0, state.heroineBonds[h.id].affinity - 8); },
              reply:`Ultima gives them a cleaner story. Pegasus says nothing; he simply covers the Eye. Yugi notices the closed expression and does not push. At home, the person who loves him hears the lie in the way he sets down his cup.`},
            {key:'weapon', tone:'bad', permanent:true, majorKey:'Eye & Necklace', label:'TURN THE DOUBT INTO LEVERAGE OVER THE RELICS', quote:'“If they can read me, I can make them pay for what they see.”',
              detail:'Permanent dark consequence: +400 Duel Coins and Sealed Apocrypha, −4 Reputation, −2 Morality; the relics grow cold toward Ultima.',
              apply:()=>{ state.money += 400; state.reputation -= 4; state.morality -= 2; if (!state.cards.includes(38)) state.cards.push(38); },
              reply:`Ultima twists his own doubt into a blade and presses it against the seven relics. The gold dims. Ishizu's Necklace turns to black glass. “You have learned to wound the things that warned you,” she says, and the harbor feels colder that evening.`}
          ]}
      ],
      end:{title:'The Eye & the Necklace Answered', text:'Ultima has faced the doubts the Millennium Eye reads and the tragedy the Necklace foresees. The memory is recorded in every character dossier.'},
      log:'Ultima answered the Millennium Eye’s reading of his hidden doubts and Ishizu’s Necklace vision beside his partner and Yugi.'
    }
  });

  // ---------------- POST-GAME • THE ISLES REMEMBER ----------------
  Object.assign(STORY_EVENTS, {
    echoesWronged: {
      id:'echoesWronged', kicker:'POST-GAME • THE ISLES REMEMBER', glyph:'↺', location:'Crescent Harbor • Old Duelists’ Walk',
      title:'Echoes of the Wronged', objective:'Return to people affected by Ultima’s harsher choices. Offer heartfelt amends or hear their resentment without asking them to forgive.',
      unlockText:'Complete Dawn of the Duel & the Ceremonial Battle.', unlock:()=>!!state.story.dawnOfTheDuel,
      isDone:()=>!!state.story.echoesWronged, complete:()=>{ state.story.echoesWronged = true; }, rewards:{coins:160,reputation:1},
      beats:[
        {speaker:'Yugi Muto',glyph:'♟',title:'Names that stayed with them',text:`The harbor has quieted after the final duel, but not every old hurt disappeared with the banners. Yugi brings Ultima a short list of people whose lives were touched by his permanent choices. “You don’t owe anyone a perfect apology,” he says. “You owe them the truth, and the space to answer honestly.”`},
        {speaker:'Ultima',glyph:'✵',title:'Choose how to face the memory',crossroads:true,text:`The memory log carries specific choices Ultima made. ${Object.entries(state.majorChoices||{}).some(([k,v])=>v==='bad')?'Among them are bargains that put coin or power ahead of someone else.':'Even choices made with good intentions left consequences and people who remember them.'} Ultima can make amends without demanding forgiveness, or meet the resentment directly and let the other person keep their anger.`,choices:[
          {key:'amends',tone:'good',permanent:true,majorKey:'Echoes of the Wronged',label:'MAKE AMENDS • OFFER REPAIR WITHOUT ASKING FOR FORGIVENESS',quote:'“I remember what I chose. I’m sorry for the harm, and I’ll make it right whether or not you forgive me.”',detail:'Permanent choice: affected memory entries are marked “amends offered”; +2 Reputation and −100 Duel Coins in restitution.',apply:()=>{state.reputation+=2;state.money=Math.max(0,state.money-100);state.epilogue.amendsOffered=true;for(const [key,value] of Object.entries(state.majorChoices||{}))if(value==='bad')state.epilogue.forgiven[key]=true;},reply:`Ultima names the choices plainly and offers restitution without excuses. Some people accept the repair; others still need time. The Journal marks those entries as “amends offered”—the harm is remembered, but the door to forgiveness is no longer closed.`},
          {key:'resentment',tone:'neutral',permanent:true,majorKey:'Echoes of the Wronged',label:'HEAR THE RESENTMENT • DO NOT DEFEND YOURSELF',quote:'“You don’t have to make this easier for me.”',detail:'Permanent choice: resentment remains honestly recorded; no reputation change, and no one is pressured to reconcile.',apply:()=>{state.epilogue.heardResentment=true;},reply:`Ultima listens through the whole answer without correcting a word. The person leaves still angry, but no longer unheard. Yugi nods. “That’s not closure,” he says. “It’s a start you didn’t get to control.”`}
        ]},
        {speaker:'Crescent Harbor',glyph:'✧',title:'A memory is not a verdict',text:`A few people accept the restitution. Others keep their distance. Their dossier entries now distinguish between harm, amends offered, and forgiveness freely given. No one’s memory is rewritten on Ultima’s behalf.`}
      ],end:{title:'The Echoes Answered',text:'Ultima has returned to the people affected by his choices. Amends do not erase consequences; any forgiveness remains the other person’s choice.'},log:'Ultima revisited people affected by his choices and offered repair or listened to their resentment.'
    },
    unsealedRemnant: {
      id:'unsealedRemnant', kicker:'POST-GAME • THE ISLES REMEMBER', glyph:'◈', location:'Crescent Harbor • Abandoned Relic Vault',
      title:'The Unsealed Remnant', objective:'Join Yugi and Ishizu to stop a collector building a counterfeit Millennium Relic from stolen memories.',
      unlockText:'Complete Dawn of the Duel & the Ceremonial Battle.', unlock:()=>!!state.story.dawnOfTheDuel,
      isDone:()=>!!state.story.unsealedRemnant, complete:()=>{ state.story.unsealedRemnant = true; }, rewards:{coins:420,chips:2,reputation:2},
      duel:{name:'The Remnant Collector',title:'Counterfeit Relic Duelist',theme:'crown',passive:{name:'False Millennium Aura',type:'energy',value:1,desc:'Gains +1 energy every turn.'}},
      beats:[
        {speaker:'Ishizu Ishtar',glyph:'☥',title:'A false relic with real victims',text:`Ishizu’s Necklace shivers over a map of the old vault. “Someone is stitching copied memories into a counterfeit Millennium Item. It cannot command a soul, but the people whose memories were stolen are waking with pieces missing.” Yugi’s jaw tightens. “Then we bring them back—and we don’t let the collector become another person we only call a monster.”`},
        {speaker:'Yugi Muto',glyph:'♟',title:'The collector’s offer',text:`The collector is frightened, not defiant. They claim the counterfeit can restore a lost sibling’s memory, and offer to surrender it if Ultima promises secrecy. Ishizu warns the stolen fragments are already destabilizing. The chosen partner stands with Ultima, but the decision is his.`},
        {speaker:'Ultima',glyph:'◈',title:'Moral Crossroads • the remnant',crossroads:true,text:`Ultima can preserve the fragile memory-copy long enough to return each stolen fragment, destroy the counterfeit immediately and risk losing the sibling’s last remaining memory, or seize the relic for himself and use its power to force the collector to cooperate.`,choices:[
          {key:'restore',tone:'good',permanent:true,majorKey:'Unsealed Remnant',label:'RESTORE THE FRAGMENTS • TAKE THE SLOWER, SAFER WAY',quote:'“No one’s memories belong to us—not even for a good reason.”',detail:'Permanent choice: +2 Reputation and +1 Morality; Yugi and Ishizu help rebuild the stolen memories one by one.',apply:()=>{state.reputation+=2;state.morality+=1;state.epilogue.remnantChoice='restore';},reply:`Ultima refuses the collector’s shortcut. Ishizu stabilizes the fragments while Yugi speaks each person’s name back to them. The sibling’s memory returns imperfectly—some details are gone—but it is theirs again.`},
          {key:'destroy',tone:'neutral',permanent:true,majorKey:'Unsealed Remnant',label:'DESTROY IT NOW • STOP FURTHER HARM',quote:'“I won’t gamble with another person’s mind.”',detail:'Permanent choice: the counterfeit is destroyed; the sibling loses a final memory, but no more fragments are taken.',apply:()=>{state.epilogue.remnantChoice='destroy';state.reputation+=1;},reply:`The counterfeit breaks. The stolen fragments stop spreading, but the sibling’s last memory of a shared childhood summer fades with it. Yugi looks stricken. “You made the safest choice for everyone else,” he says. “That doesn’t make this one painless.”`},
          {key:'seize',tone:'bad',permanent:true,majorKey:'Unsealed Remnant',label:'SEIZE THE COUNTERFEIT • FORCE THE COLLECTOR TO COOPERATE',quote:'“I’ll use the relic against the person who made it.”',detail:'Permanent dark consequence: +300 Duel Coins, −3 Reputation, −1 Morality; every witness remembers Ultima taking control.',apply:()=>{state.money+=300;state.reputation-=3;state.morality-=1;state.epilogue.remnantChoice='seize';},reply:`Ultima takes the counterfeit and compels the collector to work. The fragments return, but the method leaves the room silent. Yugi says, “We stopped a theft by making another person afraid of us. Don’t tell yourself those are the same thing.”`}
        ]},
        {speaker:'Yugi Muto',glyph:'♟',title:'Tag-team • one field, shared trust',text:`Yugi joins Ultima for the vault’s final tag-team story duel. They call turns aloud and cover each other’s weak points; the remnant collector answers with a counterfeit relic deck that mimics the seven Items without carrying their true spirits. Ishizu keeps the stolen memories stable from the sidelines.`}
      ],end:{title:'The Remnant Sealed',text:'The counterfeit Millennium Relic is contained and the stolen memory fragments are returned or protected according to Ultima’s choice.'},log:'Ultima, Yugi, and Ishizu tracked the counterfeit Millennium Relic and faced its collector in a tag-team story duel.'
    },
    duelistLegacy: {
      id:'duelistLegacy', kicker:'POST-GAME • THE ISLES REMEMBER', glyph:'✦', location:'Crescent Harbor • Rookie Practice Court',
      title:'A Duelist’s Legacy', objective:'Mentor a young rookie and decide whether the harbor monument remembers mercy and honor or victory at any cost.',
      unlockText:'Complete Dawn of the Duel & the Ceremonial Battle.', unlock:()=>!!state.story.dawnOfTheDuel,
      isDone:()=>!!state.story.duelistLegacy, complete:()=>{state.story.duelistLegacy=true;state.epilogue.monument=true;state.house.trophies.push({name:'The Isles Remember Monument',glyph:'✦',note:'A permanent monument honoring Ultima’s lesson to the next generation.'});}, rewards:{coins:300,reputation:1},
      beats:[
        {speaker:'Rookie Duelist',glyph:'♙',title:'A student with a borrowed deck',text:`A young duelist named Niko waits at the practice court, clutching a deck held together with blue thread. “Everybody says you’ve won every kind of duel,” they say. “I want to know what I should do when the only move that wins will hurt somebody.”`},
        {speaker:'Ultima',glyph:'✵',title:'Teach what your choices remember',text:()=>{const tier=alignmentTier();return `The harbor’s memory follows Ultima into the lesson: ${tier.name}. Niko has already heard stories of the choices Ultima made, kind and cruel alike. The rookie asks for a rule they can carry into their first real tournament.`;},crossroads:true,choices:[
          {key:'honor',tone:'good',permanent:true,majorKey:'Duelist’s Legacy',label:'TEACH MERCY AND HONOR • WINNING IS NEVER THE ONLY SCORE',quote:'“Protect people first. Then learn to win without making them pay for it.”',detail:'Permanent lesson: +2 Reputation and +1 Morality; the harbor monument honors mercy and honor.',apply:()=>{state.epilogue.mentorLesson='honor';state.reputation+=2;state.morality+=1;},reply:`Ultima teaches Niko to name the cost of a move before playing it. “You can still fight hard,” he says. “Just don’t confuse winning with being right.” Niko writes the words on the inside of the deck box.`},
          {key:'victory',tone:'bad',permanent:true,majorKey:'Duelist’s Legacy',label:'TEACH VICTORY AT ANY COST • LET THE RECORD DECIDE',quote:'“If you want to be remembered, make sure the last card is yours.”',detail:'Permanent lesson: +250 Duel Coins, −2 Reputation, −1 Morality; the monument records the ruthless lesson honestly.',apply:()=>{state.epilogue.mentorLesson='victory';state.money+=250;state.reputation-=2;state.morality-=1;},reply:`Ultima teaches Niko how to take the opening and never look away from the score. The rookie wins the practice duel, then notices their opponent is crying. “Is this what being remembered feels like?” Niko asks. Ultima has no easy answer.`}
        ]},
        {speaker:'Yugi Muto',glyph:'♟',title:'A monument made by the next hand',text:`Niko chooses the inscription and helps the harbor workers raise a small permanent monument beside the practice court. It records Ultima’s lesson—not as an unquestionable truth, but as the words a young duelist heard and chose to carry forward.`}
      ],end:{title:'A Duelist’s Legacy',text:'A permanent harbor monument now records the lesson Ultima chose to pass on. The Journal tracks the quest, home life, dates, and epilogue trophies.'},log:'Ultima mentored rookie Niko and helped raise the Isles Remember monument.'
    },
    interludeDomino: {
      id:'interludeDomino', kicker:'BONUS INTERLUDE • SHADOWS OVER DOMINO & CRESCENT HARBOR', glyph:'⌁', location:'KaibaCorp Sky-Tower & Neon Alley',
      title:'Interlude: Shadows Over Domino & Crescent Harbor', objective:'Trace a joint KaibaCorp and Rare-Hunter data breach across the Sky-Tower, Neon Alley, and the Ancient Ruins; choose what to do with the stolen duelist records.',
      unlockText:'Complete Arc 5 • Side by Side with Yugi.', unlock:()=>!!state.story.showcaseWithYugi,
      isDone:()=>!!state.story.interludeDomino, complete:()=>{state.story.interludeDomino=true;},
      rewards:{coins:420, chips:3, reputation:1},
      arcTier:5,
      duel:{name:'Rogue Solid Vision Assistant', title:'Skybridge Rooftop Duel • Kaiba & Yugi at Ultima’s side', theme:'dragon', passive:{name:'Corrupted Protocol', type:'atk', value:220, desc:'+220 ATK from hijacked Solid Vision data.'}},
      beats:[
        {speaker:'Mokuba Kaiba',glyph:'♟',title:'A breach in the glass tower',text:`KaibaCorp’s Sky-Tower hums with blue light, but half the card terminals blink red. Mokuba meets Ultima at the helipad with a tablet full of stolen duelist files. “Someone fused our Solid Vision training data with a Rare-Hunter ledger,” he says. “It isn’t just cheating. It’s building a map of people’s fears and favorite cards.”`},
        {speaker:'Seto Kaiba',glyph:'♛',title:'The rooftop trace',text:`Kaiba stands at the panoramic skybridge, eyes on the neon district below. “The trail splits: Neon Alley carries the encrypted handoff, and the Ancient Ruins hold an old relay the Hunters think nobody remembers. I will not let a thief use my tower to farm desperation. You, Yugi, and I settle this on the rooftop.”`},
        {speaker:'Yugi Muto',glyph:'♟',title:'What the records cost',text:`Yugi reads a few names from the breached ledger and goes quiet. “These are ordinary people, Ultima. If this database gets sold, every one of them can be cornered again. We can shut it down cleanly—or use it to track down the Hunters ourselves. I want to hear what you think before we choose.”`,crossroads:true,choices:[
          {key:'purge',tone:'good',permanent:true,majorKey:'Shadows Over Domino',label:'PURGE THE BREACH • PROTECT EVERY DUELIST’S PRIVACY',quote:'“Nobody gets to own someone else’s fear. Delete the whole ledger.”',detail:'Permanent good choice: +2 Reputation, +1 Morality, Yugi and Kaiba respect the restraint.',apply:()=>{state.reputation+=2;state.morality+=1;},reply:`Kaiba’s jaw tightens, then he gives a single nod and wipes the master key himself. “Wasteful,” he says, and means it as praise. Yugi smiles. “You chose people over leverage. That’s the friend I know.”`},
          {key:'weaponize',tone:'bad',permanent:true,majorKey:'Shadows Over Domino',label:'KEEP THE LEDGER • HUNT THE RARE HUNTERS WITH IT',quote:'“If they built a weapon out of our friends, we can turn it around.”',detail:'Permanent dark choice: +300 Duel Coins, −3 Reputation, −1 Morality; the breach stays alive.',apply:()=>{state.money+=300;state.reputation-=3;state.morality-=1;},reply:`Kaiba archives the ledger under a locked seal. “Effective,” he says coldly. “Dangerous.” Yugi does not argue, but his Puzzle dims for a moment. “Just remember whose names are in there, Ultima.”`}
        ]},
        {speaker:'Téa Gardner',glyph:'✧',title:'After the rooftop',text:`With the rooftop duel won, the friends gather as the tower lights soften into evening. ${state.house.spouse?`${spouseName()} waits beside Ultima, resting a hand over his: “You carried a lot tonight. Come home with me when this is done.”`:'The person Ultima cares for most waits quietly nearby, letting the silence say what words cannot.'} Neon Alley glows below, and for the first time all week the harbor feels like it can breathe.`}
      ],end:{title:'Shadows Over Domino Resolved',text:'The joint breach is answered according to Ultima’s permanent choice, and the Sky-Tower stands secure.'},log:'Ultima, Yugi, and Kaiba traced a joint KaibaCorp and Rare-Hunter data breach across three zones.'
    },
    sunkenTemple: {
      id:'sunkenTemple', kicker:'BONUS ARC • THE SUNKEN TEMPLE OF STARFALL', glyph:'≈', location:'Estate Boat Dock → Sunken Sea-Shrine',
      title:'Bonus Arc: The Sunken Temple of Starfall', objective:'Sail from the Cliffside Estate Boat Dock to an ancient sea-shrine linked to the Whispering Forest Ruins and face the spirit guardian’s judgment.',
      unlockText:'Complete the Interlude: Shadows Over Domino & Crescent Harbor.', unlock:()=>!!state.story.interludeDomino,
      isDone:()=>!!state.story.sunkenTemple, complete:()=>{state.story.sunkenTemple=true;state.house.trophies.push({name:'Tide-Seal of Starfall',glyph:'≈',note:'Awarded by the Sunken Temple guardian after judging Ultima’s remembered choices.'});},
      rewards:{coins:520, chips:4, card:35},
      arcTier:6,
      duel:{name:'Sunken Temple Guardian', title:'The Guardian’s Judgment • Memory at Full Tide', theme:'magic', passive:{name:'Tidal Memory', type:'lp', value:1200, desc:'+1200 LP and +150 ATK from ancient tides.'}},
      beats:[
        {speaker:'Bram Tidewater',glyph:'⚓',title:'A route beneath the tide',text:`Bram moors the estate cruiser at a hidden stair the charts never dared name. “The sea-shrine links straight back to the Whispering Forest pillars,” he says. “Old stories say a guardian tests anyone who carries the seven relics down here. Nobody comes back the same.”`},
        {speaker:'Ishizu Ishtar',glyph:'☥',title:'The stone remembers',text:`Ishizu holds the Millennium Necklace over the water; its gold stays dim. “This place does not ask what you won. It asks what you were willing to lose, and who paid for it. Your choices have already written the answer, Ultima.”`},
        {speaker:'Sunken Temple Guardian',glyph:'≈',title:'A mirror of remembered choices',text:`The guardian rises from the flooded aisle, its mask carved with both a laurel and a thorn. “Duelist, the islands have kept your ledger. Mercy and cruelty are both written in the tide. Defend what you believe deserves protection—or claim that power belongs only to the strong.”`,
          choices:[
            {key:'protect',tone:'good',permanent:true,majorKey:'Sunken Temple Judgment',label:'SWEAR TO PROTECT THE ISLANDS AND THEIR PEOPLE',quote:'“I carry what I did. Let the islands be safer for the choosing.”',detail:'Permanent vow: +2 Reputation, +1 Morality, the Tide-Seal of Starfall is awarded freely.',apply:()=>{state.reputation+=2;state.morality+=1;},reply:`The guardian lowers its spear. The water stills into a mirror of Crescent Harbor’s lamps. “Then the tide will remember you as a shelter,” it says, and places a sea-glass seal in Ultima’s hand.`},
            {key:'dominion',tone:'bad',permanent:true,majorKey:'Sunken Temple Judgment',label:'CLAIM THE SHRINE’S POWER FOR YOURSELF',quote:'“I survived every test. The islands will answer to me.”',detail:'Permanent dark vow: +400 Duel Coins, −3 Reputation, −1 Morality; the seal is taken, not given.',apply:()=>{state.money+=400;state.reputation-=3;state.morality-=1;},reply:`The guardian’s mask splits with a sound like breaking surf. “Then you are another tide that takes,” it says, and yields the seal. When the boat surfaces, the harbor lights look smaller and farther away.`}
          ]}
      ],end:{title:'The Sunken Temple Sealed',text:'The guardian has answered Ultima according to his remembered choices, and the Tide-Seal of Starfall rests among his trophies.'},log:'Ultima sailed to the Sunken Temple of Starfall and faced the guardian’s judgment of his remembered choices.'
    }
  });

  const STORY_EVENT_ORDER = Object.keys(STORY_EVENTS);
  const storyEventById = id => STORY_EVENTS[id] || null;
  const storyDoneCount = () => STORY_EVENT_ORDER.filter(id => STORY_EVENTS[id].isDone()).length;

  function epilogueReflection(part) {
    const oath = storyPicked('harborOath');
    const estate = storyPicked('estatePlan');
    const ring = storyPicked('ringWhisper');
    const covenant = state.story.covenantChoice || storyPicked('covenantDone') || 'open';
    const married = PARTNER_IDS.filter(id => state.relationships[id]?.married).map(id => partnerInfo(id).name);
    const incarnated = PARTNER_IDS.filter(id => state.relationships[id]?.incarnated).map(id => partnerInfo(id).name);
    const children = PARTNER_IDS.flatMap(id => state.relationships[id]?.children || []);
    if (part === 0) {
      const lampLine = covenant === 'open'
        ? `The Archive stands open to every islander. On the harbor wall, someone has painted the first promise in letters a child can read: NO SINGLE HAND HOLDS THE STAR.`
        : covenant === 'shared'
          ? `The Archive is held in trust by a council of keepers. Their first meeting at the harbor table lasted until dawn and ended with tea, three arguments, and a unanimous vote to meet again.`
          : `The Archive sleeps behind Ultima’s seal. Orin still lights his lamp on the pier every evening, and sometimes Ultima stands beside him in the dark, saying nothing.`;
      const oathLine = oath === 'debt'
        ? `The Harbor Oath is spoken of carefully in some houses and warmly in others. Ultima has begun the slower work of becoming someone people trust without checking the ledger.`
        : oath === 'fair'
          ? `The Harbor Oath still hangs beside the dockmaster’s ledger: fair work, fair shares, no one left carrying the whole weight.`
          : `The Harbor Oath is carved above the harbor gate in letters weathered by salt: NO ONE IN THIS HARBOR FACES THE DARK ALONE.`;
      return `Morning comes to Crescent Harbor in layers of gold and green. The gulls are loud. The bread is warm. The three story-lamps are still lit—on the pier, beneath the ruins, and high on the shrine hill.\n\n${oathLine}\n\n${lampLine}`;
    }
    if (part === 1) {
      return `The seven Millennium Items sit in a place of honor by the harbor table—not as trophies, but as witnesses. One by one, their alter egos speak to Ultima in the quiet before the harbor fully wakes.\n\n“You protected a friend first,” says the Nameless Pharaoh. “Everything else followed from that.”\n\n“I saw every heart you broke and every one you chose to spare,” says the Watching Eye. “You are still learning. Good.”\n\n“You never gave me the satisfaction of an order,” says the Serpent’s Will. “I have decided to find that admirable.”\n\n“You returned what was never yours to keep,” says the Thief’s Echo. “Well. Mostly. I am choosing to remember the best parts.”\n\n“I weigh choices, not people,” says the Justiciar. “You gave me much to weigh, and more to admire.”\n\n“Every door you opened, you knocked on first,” says the Gatekeeper. “That is the only key that matters.”\n\n“I kept the margins clear,” says the Silent Scribe. “You filled them with a life worth reading.”`;
    }
    if (part === 2) {
      const estateLine = estate === 'sanctuary'
        ? `Pegasus’s old estate has become a sanctuary: warm beds, open doors, a long table where displaced duelists and their families can find their footing again.`
        : estate === 'vault'
          ? `The old estate stands closed under Ultima’s seal. Fewer people walk its halls than before. The roses, at least, do not know how to stop climbing.`
          : `The old estate is a duel academy now, its classrooms loud with students arguing about the ethics of a well-timed trap card.`;
      const ringLine = ring === 'hide'
        ? `Some of the Ring’s secrets remain half-buried. Trust, once dented, is being hammered back into shape one honest morning at a time.`
        : `The Ring’s page hangs framed in the harbor archive, where anyone can read it and no one has to carry it alone.`;
      const houseLine = !state.house.owned
        ? `Ultima’s cottage fund is still growing. There is no hurry. The harbor itself has plenty of tables.`
        : married.length
          ? `The shared harbor cottage is full of light—${incarnated.length ? `${incarnated.join(' and ')} move through it in their own living bodies, entirely themselves, by their own choice. ` : ''}${married.join(' and ')} share its rooms and its mornings.`
          : `Ultima’s harbor cottage is quiet and full of books, with a light left on above the door for whenever someone comes by.`;
      const familyLine = children.length
        ? `The Family Room is louder than it used to be. There are boots by the door and cards on the table and a family built from consent, patience, and a great many shared meals.`
        : `The Family Room waits, ready for whatever shape the future takes—or stays a room for chosen family and friends.`;
      return `The silver seam above Dark Ruins has faded into blue sky. ${estateLine}\n\n${ringLine}\n\n${houseLine} ${familyLine}`;
    }
    return `Yugi finishes his tea and bumps his shoulder against Ultima’s. Down the pier, Orin is showing a group of children how to trim a lamp wick. Sol is pretending not to listen from his bench. Somewhere in the square, Tea laughs at something Joey said, and Ivy is opening the card shop shutters.\n\n“Same time tomorrow?” Yugi asks.\n\nUltima looks at the harbor—the lamps, the people, the open road beyond the water—and smiles. The story is not over. It is simply, at last, free to continue.`;
  }

  // Reflections for the third act, shaped by the permanent choices made earlier.
  function bookReflection(part) {
    const covenant = state.story.covenantChoice || storyPicked('covenantDone') || 'open';
    const book = state.story.bookChoice || storyPicked('bookSealed') || 'release';
    const oath = storyPicked('harborOath') || 'shelter';
    const married = PARTNER_IDS.filter(id => state.relationships[id]?.married).map(id => partnerInfo(id).name);
    const incarnated = PARTNER_IDS.filter(id => state.relationships[id]?.incarnated).map(id => partnerInfo(id).name);
    const children = PARTNER_IDS.flatMap(id => state.relationships[id]?.children || []);
    if (part === 0) {
      const archiveLine = covenant === 'sealed'
        ? `The Archive still answers only to Ultima’s seal, so the ledger arrived on the pier instead of in its halls—as if the tide itself refused to keep a secret behind one door.`
        : covenant === 'shared'
          ? `The council of keepers had no warning. The ledger simply appeared on the harbor table between two teacups, its cover wet with water that smells of the Archive’s deep stair.`
          : `The Archive stands open to all, and yet this book still washed ashore at dawn, as though some promises need a witness from the harbor before they can enter the light.`;
      return `A second morning comes to Crescent Harbor, quieter than the first. The lamps are trimmed and burning. ${archiveLine}\n\nOrin turns the salt-darkened cover over. The title is stamped in faded gold: “The Book of Unkept Promises”. Inside are names—some old, some written in a hand still fresh—and beside each one, a space left for a witness.`;
    }
    if (part === 1) {
      const bookLine = book === 'release'
        ? `Ultima chose release. The names now rest in a memorial wall beside the Harbor Beacon, where anyone can read them and no one is asked to carry what another life left unfinished.`
        : book === 'entrust'
          ? `Ultima entrusted the Book to a council of witnesses. Its pages turn slowly, argued over and cared for by many hands, and each name is answered in its own time.`
          : `Ultima sealed the Book beneath his own hand. It rests in the Archive’s inner vault, safe from misuse, and the harbor speaks of it only in low voices.`;
      return `The Ledger-Keeper answers at last, its voice no longer a burden but a quiet account settled. ${bookLine}\n\nOrin sets his lantern beside the finished page. “A promise does not have to be kept forever to have mattered,” he says. “It only has to have been meant.”`;
    }
    if (part === 2) {
      const homeLine = married.length
        ? `At the harbor cottage, ${married.join(' and ')} ${married.length > 1 ? 'have' : 'has'} set out an extra cup${incarnated.length ? `—${incarnated.join(' and ')} ${incarnated.length > 1 ? 'carry' : 'carries'} it with hands entirely their own` : ''}. ${children.length ? `${children.join(' and ')} ${children.length > 1 ? 'have' : 'has'} left a crooked drawing of the three lamps on the table.` : 'The table has room for whoever knocks.'}`
        : `Ultima’s cottage keeps a light above the door, and the harbor square keeps a table long enough for anyone who wants to sit.`;
      const oathLine = oath === 'debt'
        ? `The old ledger from the Harbor Oath is still in a drawer somewhere, but fewer people ask to see it each week.`
        : oath === 'fair'
          ? `The fair-trade charter is pinned beside the dockmaster’s window, its corners curling from salt air.`
          : `The carved words above the harbor gate remain legible in the morning sun: NO ONE IN THIS HARBOR FACES THE DARK ALONE.`;
      return `${homeLine}\n\n${oathLine}\n\nBram has stopped checking the dawn horizon and started teaching a younger fisherman how to read the swell. Sienna’s maps now include a small road to Marrowmere. Maren keeps two wicks trimmed at the shrine, and Kestrel claims every friendly duel on the circuit road is a rehearsal for the next one.`;
    }
    const morningChoice = storyPicked('morningAfter') || 'table';
    const closing = morningChoice === 'lamp'
      ? `Ultima walks the three lamps before breakfast. Beacon, gate, shrine—each flame steady, each answered by someone who chose to keep watch.`
      : morningChoice === 'teach'
        ? `Ultima spends the morning at Ivy’s counter, showing a new duelist how to hold a card without letting the deck hold them.`
        : `Ultima pulls out one more chair at the harbor table. Nobody asks whose it is. There is always room for the next person who needs a place to belong.`;
    return `The Book of Unkept Promises is closed, and the island is not smaller for it. The seven relics rest by the tea cups, no longer the center of the story—only witnesses to it.\n\n${closing}\n\nYugi catches Ultima’s eye across the square and raises his cup. “Same time tomorrow?”\n\nUltima raises his own. “Same time tomorrow.”`;
  }

  // ---------------------------------------------------------------------------
  // Extended story runtime — beats, choices, story duels, and traversal targets
  // ---------------------------------------------------------------------------
  const STORY_SPOTS = {
    harborOath:{x:840,y:1060,npc:'yugi',label:'Meet Yugi and the harbor circle'},
    rodWhisper:{x:360,y:470,label:'Listen to the Millennium Rod at the Shadow Docks'},
    keeperWarning:{x:1620,y:840,npc:'sol',label:'Ask Sol the Watchman about the lamps'},
    ringWhisper:{x:1860,y:1030,label:'Examine the Millennium Ring in Dark Ruins'},
    estatePlan:{x:1840,y:520,npc:'pegasus',label:'Return to the Old Estate'},
    grandpaHome:{x:840,y:1060,npc:'yugi',label:'Join Grandpa and Yugi at the harbor table'},
    sevenRelics:{x:840,y:1060,npc:'yugi',label:'Lay the seven relics out with Yugi'},
    afterCeremony:{x:840,y:1060,npc:'yugi',label:'Walk back to Yugi at the harbor square'},
    starfallBegins:{x:1860,y:1030,label:'Inspect the silver seam at Dark Ruins'},
    archiveFound:{x:1860,y:1030,label:'Descend the silver stair beneath Dark Ruins'},
    lamplighterMet:{x:1860,y:1030,label:'Hear Orin Vale’s plan at the Archive Gate'},
    lamp1:{x:450,y:1160,label:'Relight the Harbor Beacon on Moonlit Pier'},
    lamp2:{x:1860,y:1030,label:'Relight the lamp at the Archive Gate'},
    lamp3:{x:1525,y:385,label:'Relight the Star Shrine lamp'},
    regentConfronted:{x:1860,y:1030,label:'Enter the Regent’s Court beneath Dark Ruins'},
    covenantDone:{x:1860,y:1030,label:'Enter the heart of the Drowned Archive'},
    epilogueDone:{x:900,y:1080,npc:'yugi',label:'Begin the next morning in Crescent Harbor'},
    bookOfNames:{x:840,y:1060,npc:'yugi',label:'Open the drowned ledger with Yugi'},
    witnessTide:{x:580,y:860,npc:'bram',label:'Hear Bram’s unfinished cast'},
    witnessInk:{x:700,y:560,npc:'sienna',label:'Follow Sienna’s unfinished map'},
    witnessWatch:{x:1620,y:840,npc:'sol',label:'Ask Sol about the First Watchman'},
    bookSealed:{x:1860,y:1030,label:'Answer the Ledger-Keeper in the Drowned Archive'},
    morningAfter:{x:840,y:1060,npc:'yugi',label:'Gather at the harbor table with Yugi'},
    virtualSiegeBegins:{x:1560,y:1100,label:'Enter the Big Five’s digital fortress'},
    virtualDuelists:{x:1520,y:1240,label:'Hold the line on the Data Causeway'},
    bigFiveConspiracy:{x:1960,y:640,label:'Read the Big Five corporate ledger'},
    virtualBreakout:{x:1620,y:300,label:'Break the Firewall Core'},
    dragonsAwaken:{x:640,y:740,label:'Answer the cursed Dark Seal at the black tide'},
    rescueFallenAllies:{x:400,y:1260,label:'Face the Shadow Leviathan on the Drowned Causeway'},
    legendaryDragons:{x:1640,y:440,label:'Rally the Legendary Dragons at the Star Shrine'},
    breakShadowBarrier:{x:1980,y:1120,label:'Break the Shadow Barrier at Dark Ruins'},
    grandChampionship:{x:1180,y:1320,label:'Enter the international Grand Championship'},
    sabotagePlot:{x:1120,y:1220,label:'Investigate the Championship sabotage'},
    showcaseWithYugi:{x:1480,y:1320,label:'Play the final Championship showcase'},
    millenniumMemoryWorld:{x:1980,y:400,label:'Open the doorway to the Millennium Memory World'},
    shadowKingZorc:{x:1660,y:1160,label:'Face Shadow King Zorc beneath the sealed name'},
    dawnOfTheDuel:{x:1060,y:940,label:'Gather at the harbor overlook for the final Ceremonial Duel'},
    ringAndRodTest:{x:1700,y:980,label:'Answer the Rod’s shadow possession'},
    scaleAndKeyTrial:{x:1260,y:400,label:'Unlock the inner soul chambers'},
    eyeAndNecklace:{x:880,y:940,label:'Face the Eye and the Necklace at the overlook'},
    interludeDomino:{x:760,y:330,npc:'kaiba',label:'Meet Kaiba at the Sky-Tower helipad'},
    sunkenTemple:{x:1300,y:1140,label:'Sail from the Estate Private Boat Dock'}
  };
  const ensureStoryProgress = id => {
    if (!state.storyProgress || typeof state.storyProgress !== 'object') state.storyProgress = {};
    if (!state.storyProgress[id]) state.storyProgress[id] = {beat:0, duelWon:false, done:false};
    const p = state.storyProgress[id];
    if (typeof p.beat !== 'number') p.beat = 0;
    return p;
  };
  const activeStoryEvents = () => STORY_EVENT_ORDER.map(id => STORY_EVENTS[id]).filter(ev => !ev.isDone() && ev.unlock());
  const storySpotFor = (evOrId) => STORY_SPOTS[typeof evOrId === 'string' ? evOrId : evOrId.id] || null;
  const npcStoryEvent = npcId => activeStoryEvents().find(ev => storySpotFor(ev)?.npc === npcId) || null;
  const storyPickedAt = (id, beat) => (state.storyTalks || {})[`${id}:${beat}`] || null;
  const storyText = t => typeof t === 'function' ? t() : String(t ?? '');
  const storyParagraphs = t => storyText(t).split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
  function storyDialogueHtml(id, beat) {
    const lines = STORY_DIALOGUE[id]?.[beat] || [];
    if (!lines.length) return '';
    return `<div class="story-exchanges"><div class="story-exchanges-label">SCENE DIALOGUE</div>${lines.map(([who, line]) => `<div class="story-exchange"><b>${esc(who)}</b><span>${esc(line)}</span></div>`).join('')}</div>`;
  }
  function portraitHtml(speakers, active, lines=null, note='') {
    if (!window.StarfallPortraits) return '';
    const list = [...new Set(speakers.filter(Boolean))].slice(0, 3);
    if (!list.length) return '';
    const attrs = `data-portraits="1" data-speakers="${esc(list.join('|'))}" data-active="${esc(active || list[0])}" data-outfit="${esc(state.house?.equippedOutfit||'crescentInitiate')}" data-yugi-style="${esc(state.house?.companionOutfits?.yugi||'classic')}" data-wife-style="${esc(state.house?.companionOutfits?.wife||'classic')}" data-wife-id="${esc(state.house?.spouse||'')}"`;
    return `<div class="portrait-panel" ${attrs}${lines ? ` data-lines="${esc(JSON.stringify(lines))}"` : ''}${note ? ` data-note="${esc(note)}"` : ''}></div>`;
  }
  function storyCtaHtml(npcId) {
    const ev = npcStoryEvent(npcId);
    if (!ev) return '';
    return `<div class="duel-actions"><button class="primary-button" data-open-story="${ev.id}">CONTINUE STORY • ${esc(ev.title.toUpperCase())}</button></div>`;
  }
  function storyNextHint(id) {
    const idx = STORY_EVENT_ORDER.indexOf(id);
    for (let i = idx + 1; i < STORY_EVENT_ORDER.length; i++) {
      const ev = STORY_EVENTS[STORY_EVENT_ORDER[i]];
      if (!ev.isDone() && ev.unlock()) return ev;
    }
    return null;
  }

  function openStoryEvent(id, beatArg, opts={}) {
    const ev = storyEventById(id);
    if (!ev) return;
    const done = ev.isDone() || !!state.storyProgress?.[id]?.done;
    const replay = opts.replay !== undefined ? !!opts.replay : done;
    if (!replay && !ev.unlock()) { toast(`Story locked: ${ev.unlockText}`); return; }
    const prog = ensureStoryProgress(id);
    const last = ev.beats.length - 1;
    const beat = Math.max(0, Math.min(last, typeof beatArg === 'number' ? beatArg : (prog.beat || 0)));
    const b = ev.beats[beat];
    const slot = `${id}:${beat}`;
    const chosen = (state.storyTalks || {})[slot] || null;
    const choice = b.choices ? b.choices.find(c => c.key === chosen) : null;
    let choiceHtml = '';
    let gateOpen = true;
    if (b.choices) {
      if (choice) {
        choiceHtml = `<div class="story-choice-picked ${choice.tone || ''}"><span class="tag ${choice.tone==='good'?'teal':choice.tone==='bad'?'danger':'gold'}">${choice.permanent ? 'PERMANENT CHOICE' : 'CHOICE RECORDED'} • ${esc(choice.label)}</span><p class="dialogue-copy">${storyParagraphs(choice.reply)}</p>${choice.permanent && choice.detail ? `<p class="consent-note">${esc(choice.detail)}</p>` : ''}</div>`;
      } else {
        gateOpen = false;
        choiceHtml = `<h3 style="margin-top:14px">${b.crossroads ? CROSSROADS_TITLE : 'Choose Ultima’s reply'} ${b.choices.some(c=>c.permanent) ? '<span class="permanent-badge">MAJOR • PERMANENT</span>' : ''}</h3><div class="choice-grid">${b.choices.map(c => `<button class="choice-button ${c.tone || ''}" data-story-choice="${id}" data-beat="${beat}" data-key="${esc(c.key)}"><b>${esc(c.label)}</b>${c.quote ? `<em>${esc(c.quote)}</em>` : ''}${c.detail ? `<small>${esc(c.detail)}</small>` : (c.permanent ? '' : '<small>This reply helps shape the scene. It is recorded in your chronicle.</small>')}</button>`).join('')}</div>`;
      }
    }
    const isLast = beat === last;
    const needsDuel = isLast && !!ev.duel && !prog.duelWon && !done && !replay;
    let nextLabel = beat < last ? 'CONTINUE →' : (replay || done ? 'FINISH SCENE' : needsDuel ? 'CONTINUE TO THE DUEL' : 'COMPLETE CHAPTER');
    const nextHtml = gateOpen ? `<button class="primary-button" data-story-next="${id}" data-beat="${beat}" data-replay="${replay ? '1' : ''}">${nextLabel}</button>` : `<span class="footer-note">CHOOSE A REPLY TO CONTINUE</span>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${esc(ev.kicker)} • BEAT ${beat+1}/${ev.beats.length}${replay ? ' • REPLAY' : ''}</div><h2>${esc(ev.title)}</h2><p class="modal-sub">${esc(ev.objective)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="story-beat">${portraitHtml([b.speaker, ...(STORY_DIALOGUE[id]?.[beat] || []).map(l => l[0]), 'Ultima'], b.speaker, (STORY_DIALOGUE[id]?.[beat]?.length ? STORY_DIALOGUE[id][beat] : null), b.text)}<div class="story-speaker"><span class="story-glyph">${b.glyph || '✦'}</span><div><small>${esc(b.speaker)}</small><b>${esc(b.title || '')}</b></div></div><div class="dialogue-copy story-text">${storyParagraphs(b.text)}</div>${storyDialogueHtml(id, beat)}</div>
      ${choiceHtml}
      <div class="modal-footer"><span class="footer-note">${esc(ev.location.toUpperCase())} • ${replay || done ? 'COMPLETED SCENE' : `CHAPTER ${id}`.toUpperCase()}${ev.duel && !prog.duelWon && !done ? ' • STORY DUEL AHEAD' : ''}</span><div class="duel-actions" style="margin:0"><button class="secondary-button" data-close>${replay || done ? 'CLOSE' : 'STEP AWAY'}</button>${nextHtml}</div></div>`, 'wide story-modal');
  }

  function chooseStoryOption(id, beat, key) {
    const ev = storyEventById(id), b = ev?.beats?.[beat];
    const choice = b?.choices?.find(c => c.key === key);
    if (!ev || !choice) return;
    if (ev.isDone() || state.storyProgress?.[id]?.done) return;
    const slot = `${id}:${beat}`;
    if (!state.storyTalks || typeof state.storyTalks !== 'object') state.storyTalks = {};
    if (state.storyTalks[slot]) return;
    state.storyTalks[slot] = key;
    if (choice.permanent) {
      if (choice.majorKey) state.majorChoices[choice.majorKey] = choice.tone || key;
      if (typeof choice.apply === 'function') choice.apply();
    }
    save(); updateHud();
    openStoryEvent(id, beat);
  }

  function advanceStory(id, beat, replay) {
    const ev = storyEventById(id);
    if (!ev) return;
    const prog = ensureStoryProgress(id);
    if (replay || prog.done) {
      if (beat + 1 < ev.beats.length) openStoryEvent(id, beat + 1, {replay:true});
      else showStoryEnd(id, [], true);
      return;
    }
    const b = ev.beats[beat];
    if (b.choices && !storyPickedAt(id, beat)) return;
    if (beat + 1 < ev.beats.length) {
      prog.beat = beat + 1; save();
      openStoryEvent(id, beat + 1);
      return;
    }
    prog.beat = beat;
    if (ev.duel && !prog.duelWon) { save(); openStoryDuelPrompt(id); return; }
    completeStoryEvent(id);
  }

  function openStoryDuelPrompt(id) {
    const ev = storyEventById(id);
    if (!ev?.duel) { completeStoryEvent(id); return; }
    const d = ev.duel;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STORY DUEL • ${esc(ev.location.toUpperCase())}</div><h2>${esc(d.name)}</h2><p class="modal-sub">${esc(d.title || ev.title)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="story-beat"><div class="story-speaker"><span class="story-glyph">⚔</span><div><small>STORY OPPONENT</small><b>${esc(d.name)}</b></div></div><p class="dialogue-copy">${esc(ev.objective)}</p></div>
      <div class="duel-stakes"><b>Passive:</b> ${esc(d.passive?.name || 'None')} — ${esc(d.passive?.desc || 'No special passive.')}. <b>Stakes:</b> This is a story duel. Losing costs no coins, cards, or progress, and Ultima can retry whenever he chooses.</div>
      <div class="duel-actions"><button class="secondary-button" data-story-back="${id}" data-beat="${ev.beats.length - 1}">BACK TO THE SCENE</button><button class="primary-button" data-story-duel="${id}">FACE ${esc(d.name.toUpperCase())}</button></div>`, 'small');
  }

  function startStoryDuel(id) {
    const ev = storyEventById(id);
    if (!ev?.duel) { completeStoryEvent(id); return; }
    const d = ev.duel;
    const opponent = {id:`story_${id}`, name:d.name, title:d.title || ev.title, theme:d.theme || 'magic', passive:d.passive || {name:'None', type:'none', value:0, desc:'No special passive.'}, art:'✦', color:'#e6c98b'};
    sfx('duel');
    beginDuel(opponent, {context:{type:'story', storyId:id}});
  }

  function finishStoryDuel(ctx, won) {
    const id = ctx.storyId, ev = storyEventById(id);
    if (!ev) return;
    const prog = ensureStoryProgress(id);
    if (won) {
      prog.duelWon = true; prog.beat = ev.beats.length - 1; save();
      completeStoryEvent(id);
    } else {
      save(); updateHud();
      showDuelResult(false, `${ev.duel.name} holds the field`, 'No coins, cards, or story progress are lost. The scene can be replayed or the duel retried whenever Ultima is ready.', `<button class="primary-button" data-story-duel="${id}">TRY THE DUEL AGAIN</button><button class="secondary-button" data-story-back="${id}" data-beat="${ev.beats.length - 1}">BACK TO THE SCENE</button>`);
    }
  }

  function completeStoryEvent(id, alreadyWon=false) {
    const ev = storyEventById(id);
    if (!ev) return;
    const prog = ensureStoryProgress(id);
    if (prog.done || (!alreadyWon && ev.isDone())) { showStoryEnd(id, [], true); return; }
    ev.complete();
    const got = [];
    const r = ev.rewards || {}, tier = ARC_TIERS[ev.arcTier] || null;
    if (r.coins) { const coins = coinBonus(Math.round(r.coins * (tier?.coinMult || 1))); state.money += coins; got.push(`+${coins} duel coins`); }
    if (r.chips) { state.chips += r.chips; got.push(`+${r.chips} Star Chips (tournament currency)`); }
    if (r.reputation) { state.reputation += r.reputation; got.push(`+${r.reputation} Reputation`); }
    if (r.card !== undefined && cardPool[r.card] && !state.cards.includes(r.card)) { state.cards.push(r.card); got.push(`${cardPool[r.card].name} added to the collection`); }
    if (r.gift && GIFTS[r.gift]) { state.inventory.gifts[r.gift] = (state.inventory.gifts[r.gift] || 0) + 1; got.push(`${GIFTS[r.gift].name} added to gifts`); }
    if (r.crest) { state.crest = true; got.push('True Duelist’s Crest unlocked'); }
    prog.done = true; prog.beat = ev.beats.length - 1;
    if (!Array.isArray(state.storyLog)) state.storyLog = [];
    if (!state.storyLog.some(e => e.id === id)) state.storyLog.unshift({id, title:ev.title, log:ev.log});
    save(); updateHud(); sfx('win');
    showStoryEnd(id, got, false);
  }

  function showStoryEnd(id, got=[], replay=false) {
    const ev = storyEventById(id);
    if (!ev) return;
    const nextEv = storyNextHint(id);
    const nextHint = nextEv
      ? `<div class="consent-note">Next story scene available: <b>${esc(nextEv.title)}</b> — ${esc(storySpotFor(nextEv)?.label || nextEv.location)}.</div>`
      : '';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${replay ? 'STORY REPLAY COMPLETE' : 'STORY CHAPTER COMPLETE'} • ${esc(ev.location.toUpperCase())}</div><h2>${esc(ev.end.title)}</h2><p class="modal-sub">${esc(ev.end.text)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="story-beat"><div class="story-speaker"><span class="story-glyph">${ev.glyph || '✦'}</span><div><small>${esc(ev.title.toUpperCase())}</small><b>${esc(ev.kicker)}</b></div></div><p class="dialogue-copy">${esc(ev.log)}</p></div>
      ${got.length ? `<div class="duel-stakes"><b>Rewards:</b> ${esc(got.join(' • '))}</div>` : ''}
      ${replay ? '' : nextHint}
      <div class="duel-actions"><button class="primary-button" data-close>CONTINUE THE JOURNEY</button></div>`, 'wide story-modal');
  }

  const campaign = [
    {chapter:'I', kind:'STORY', icon:'✧', title:'Starfall Island Tournament • A Friend in Need', desc:'Arc One begins: stand with Yugi, collect tournament-only Star Chips, and save his grandfather’s soul from the Rare Hunters’ Shadow Game.', reward:'Millennium Puzzle • Island Tournament arc', done:()=>state.story.yugi},
    {chapter:'II', kind:'STORY', icon:'✧', title:STORY_EVENTS.harborOath.title, desc:STORY_EVENTS.harborOath.objective, reward:'Harbor Oath • 40 ◈', done:()=>STORY_EVENTS.harborOath.isDone(), storyId:'harborOath'},
    {chapter:'III', kind:'TRIALS', icon:'⚔', title:'The Duelist Kingdom Gate', desc:'Prove both halves of your deck: defeat Jax in the Toon-only showcase and Rowan in the Gravekeeper-only trial.', reward:'Kingdom invitation', done:()=>!!state.won.jax && !!state.won.rowan},
    {chapter:'IV', kind:'SIDE', icon:'▤', title:'Ivy’s Cabinet', desc:'Spend duel coins at Ivy’s card shop to add a card, gift, or wedding ring to your inventory.', reward:'Shop unlocked', done:()=>state.shopBuys > 0},
    {chapter:'V', kind:'TOURNAMENT', icon:'♛', title:'Starfall Island Tournament • Harbor Rookie Cup', desc:'Spend tournament-only Star Chips to enter the Rookie Cup. Win all three rounds, recover the Millennium Key, and keep Yugi’s grandfather’s soul within reach.', reward:'Millennium Key • Starfall Island Tournament', done:()=>state.tournaments.rookie.champion},
    {chapter:'VI', kind:'SHADOW', icon:'☠', title:'Shadow at the Docks', desc:'Accept the Hooded Rare Hunter’s Shadow Game. Win to claim the Millennium Rod and protect your deck.', reward:'Millennium Rod', done:()=>(state.shadowWins.hunter || 0) > 0},
    {chapter:'VII', kind:'STORY', icon:'♜', title:STORY_EVENTS.rodWhisper.title, desc:STORY_EVENTS.rodWhisper.objective, reward:'Rod’s memory • 70 ◈', done:()=>STORY_EVENTS.rodWhisper.isDone(), storyId:'rodWhisper'},
    {chapter:'VIII', kind:'TOURNAMENT', icon:'♛', title:'Shrine Invitational', desc:'Win the Shrine Invitational to earn the Millennium Scale.', reward:'Millennium Scale', done:()=>state.tournaments.shrine.champion},
    {chapter:'IX', kind:'STORY', icon:'♜', title:STORY_EVENTS.keeperWarning.title, desc:STORY_EVENTS.keeperWarning.objective, reward:'Lampkeeper’s map • 80 ◈', done:()=>STORY_EVENTS.keeperWarning.isDone(), storyId:'keeperWarning'},
    {chapter:'X', kind:'SHADOW', icon:'☠', title:'The Special Rare Hunter', desc:'Face Arcana in a high-stakes Shadow Game to win the Millennium Ring.', reward:'Millennium Ring', done:()=>(state.shadowWins.special || 0) > 0},
    {chapter:'XI', kind:'STORY', icon:'◎', title:STORY_EVENTS.ringWhisper.title, desc:STORY_EVENTS.ringWhisper.objective, reward:'Ring’s page • 60 ◈', done:()=>STORY_EVENTS.ringWhisper.isDone(), storyId:'ringWhisper'},
    {chapter:'XII', kind:'STORY', icon:'◉', title:'Starfall Island Tournament • Pegasus’s Game', desc:'With three Millennium Items and the Star Chip circuit behind you, face Pegasus and free Yugi’s grandfather from the Shadow Game.', reward:'Millennium Eye • grandfather rescued', done:()=>!!state.story.grandfatherRescued},
    {chapter:'XIII', kind:'STORY', icon:'◉', title:STORY_EVENTS.estatePlan.title, desc:STORY_EVENTS.estatePlan.objective, reward:'Estate charter • 50 ◈', done:()=>STORY_EVENTS.estatePlan.isDone(), storyId:'estatePlan'},
    {chapter:'XIV', kind:'STORY', icon:'♟', title:STORY_EVENTS.grandpaHome.title, desc:STORY_EVENTS.grandpaHome.objective, reward:'Family meal • 90 ◈ + charm', done:()=>STORY_EVENTS.grandpaHome.isDone(), storyId:'grandpaHome'},
    {chapter:'XV', kind:'TOURNAMENT', icon:'♛', title:'Harbor City Finals • Champions Circuit', desc:'Enter the Harbor City Finals and win the Champions Circuit to earn the Millennium Tauk while Rare-Card hunters close in.', reward:'Millennium Tauk • Finals berth', done:()=>state.tournaments.champions.champion},
    {chapter:'XVI', kind:'STORY', icon:'✵', title:STORY_EVENTS.sevenRelics.title, desc:STORY_EVENTS.sevenRelics.objective, reward:'Seven lights • 110 ◈', done:()=>STORY_EVENTS.sevenRelics.isDone(), storyId:'sevenRelics'},
    {chapter:'XVII', kind:'FINALE', icon:'✦', title:'The Ceremonial Duel', desc:'With all seven Millennium Items gathered at Yugi’s table, duel Yugi and honor the friendship that began this journey.', reward:'Ultima’s next chapter', done:()=>state.story.ceremonialDone},
    {chapter:'XVIII', kind:'STORY', icon:'✵', title:STORY_EVENTS.afterCeremony.title, desc:STORY_EVENTS.afterCeremony.objective, reward:'A new chapter • 110 ◈', done:()=>STORY_EVENTS.afterCeremony.isDone(), storyId:'afterCeremony'},
    {chapter:'XIX', kind:'STORY', icon:'✷', title:`Harbor City Finals • ${STORY_EVENTS.starfallBegins.title}`, desc:`Arc Two begins: ${STORY_EVENTS.starfallBegins.objective} Join Yugi against Rare-Card hunters and uncover the ancient shadow magic behind the harbor’s trials.`, reward:'Orin’s welcome • Harbor City Finals arc • 100 ◈', done:()=>STORY_EVENTS.starfallBegins.isDone(), storyId:'starfallBegins'},
    {chapter:'XX', kind:'STORY', icon:'☽', title:STORY_EVENTS.archiveFound.title, desc:STORY_EVENTS.archiveFound.objective, reward:'Tidebound Oracle card • 180 ◈', done:()=>STORY_EVENTS.archiveFound.isDone(), storyId:'archiveFound'},
    {chapter:'XXI', kind:'STORY', icon:'✦', title:STORY_EVENTS.lamplighterMet.title, desc:STORY_EVENTS.lamplighterMet.objective, reward:'Three lamps named • 90 ◈', done:()=>STORY_EVENTS.lamplighterMet.isDone(), storyId:'lamplighterMet'},
    {chapter:'XXII', kind:'STORY', icon:'✦', title:STORY_EVENTS.lamp1.title, desc:STORY_EVENTS.lamp1.objective, reward:'Harbor Beacon lit • 140 ◈', done:()=>STORY_EVENTS.lamp1.isDone(), storyId:'lamp1'},
    {chapter:'XXIII', kind:'STORY', icon:'✦', title:STORY_EVENTS.lamp2.title, desc:STORY_EVENTS.lamp2.objective, reward:'Archive Gate lit • 150 ◈', done:()=>STORY_EVENTS.lamp2.isDone(), storyId:'lamp2'},
    {chapter:'XXIV', kind:'STORY', icon:'✦', title:STORY_EVENTS.lamp3.title, desc:STORY_EVENTS.lamp3.objective, reward:'Harbor Sentinel card • 170 ◈', done:()=>STORY_EVENTS.lamp3.isDone(), storyId:'lamp3'},
    {chapter:'XXV', kind:'STORY', icon:'♛', title:STORY_EVENTS.regentConfronted.title, desc:STORY_EVENTS.regentConfronted.objective, reward:'Regent’s crown • 280 ◈', done:()=>STORY_EVENTS.regentConfronted.isDone(), storyId:'regentConfronted'},
    {chapter:'XXVI', kind:'STORY', icon:'✶', title:STORY_EVENTS.covenantDone.title, desc:STORY_EVENTS.covenantDone.objective, reward:'Starfall Covenant card • 100 ◈', done:()=>STORY_EVENTS.covenantDone.isDone(), storyId:'covenantDone'},
    {chapter:'XXVII', kind:'FINALE', icon:'✵', title:STORY_EVENTS.epilogueDone.title, desc:STORY_EVENTS.epilogueDone.objective, reward:'The next morning • 500 ◈ + charm', done:()=>STORY_EVENTS.epilogueDone.isDone(), storyId:'epilogueDone'},
    {chapter:'XXVIII', kind:'PARTNER', icon:'♥', title:'A Home Beside the Harbor', desc:'Marry someone you love and buy the shared harbor cottage.', reward:'Shared home', done:()=>PARTNER_IDS.some(id=>state.relationships[id].married) && state.house.owned},
    {chapter:'XXIX', kind:'FAMILY', icon:'⌂', title:'A Future of Their Choosing', desc:'Prepare the Family Room and choose an age-appropriate adoption or mentorship family plan with your spouse.', reward:'Family chapter', done:()=>PARTNER_IDS.some(id=>state.relationships[id].children.length > 0)},
    {chapter:'XXX', kind:'STORY', icon:'☽', title:STORY_EVENTS.bookOfNames.title, desc:STORY_EVENTS.bookOfNames.objective, reward:'The ledger opened • 60 ◈', done:()=>STORY_EVENTS.bookOfNames.isDone(), storyId:'bookOfNames'},
    {chapter:'XXXI', kind:'STORY', icon:'≈', title:STORY_EVENTS.witnessTide.title, desc:STORY_EVENTS.witnessTide.objective, reward:'Elowen’s name returned • 90 ◈ + charm', done:()=>STORY_EVENTS.witnessTide.isDone(), storyId:'witnessTide'},
    {chapter:'XXXII', kind:'STORY', icon:'✧', title:STORY_EVENTS.witnessInk.title, desc:STORY_EVENTS.witnessInk.objective, reward:'Marrowmere restored • 100 ◈', done:()=>STORY_EVENTS.witnessInk.isDone(), storyId:'witnessInk'},
    {chapter:'XXXIII', kind:'STORY', icon:'♜', title:STORY_EVENTS.witnessWatch.title, desc:STORY_EVENTS.witnessWatch.objective, reward:'Hallow relieved • 120 ◈', done:()=>STORY_EVENTS.witnessWatch.isDone(), storyId:'witnessWatch'},
    {chapter:'XXXIV', kind:'FINALE', icon:'✶', title:STORY_EVENTS.bookSealed.title, desc:STORY_EVENTS.bookSealed.objective, reward:'The Unwritten Page • 250 ◈', done:()=>STORY_EVENTS.bookSealed.isDone(), storyId:'bookSealed'},
    {chapter:'XXXV', kind:'FINALE', icon:'✵', title:STORY_EVENTS.morningAfter.title, desc:STORY_EVENTS.morningAfter.objective, reward:'The table grows • 300 ◈ + charm', done:()=>STORY_EVENTS.morningAfter.isDone(), storyId:'morningAfter'},
    {chapter:'XXXVI', kind:'STORY', icon:'▣', title:'Arc 3 • Virtual World Siege: The Firewall Closes', desc:STORY_EVENTS.virtualSiegeBegins.objective, reward:'+2 Star Chips • 160 ◈', done:()=>STORY_EVENTS.virtualSiegeBegins.isDone(), storyId:'virtualSiegeBegins'},
    {chapter:'XXXVII', kind:'DUEL', icon:'⚔', title:'Arc 3 • Ghosts in the Circuit', desc:STORY_EVENTS.virtualDuelists.objective, reward:'+2 Star Chips • 180 ◈ • Harpie’s Feather Duster', done:()=>STORY_EVENTS.virtualDuelists.isDone(), storyId:'virtualDuelists'},
    {chapter:'XXXVIII', kind:'STORY', icon:'▤', title:'Arc 3 • The Men Behind the Firewall', desc:STORY_EVENTS.bigFiveConspiracy.objective, reward:'+2 Star Chips • 220 ◈ • Dark Magical Circle', done:()=>STORY_EVENTS.bigFiveConspiracy.isDone(), storyId:'bigFiveConspiracy'},
    {chapter:'XXXIX', kind:'FINALE', icon:'✦', title:'Arc 3 • Breaking the Signal', desc:STORY_EVENTS.virtualBreakout.objective, reward:'+2 Star Chips • 260 ◈ • charm', done:()=>STORY_EVENTS.virtualBreakout.isDone(), storyId:'virtualBreakout'},
    {chapter:'XL', kind:'STORY', icon:'♨', title:'Arc 4 • Waking the Dragons: The Cursed Dark Seal', desc:STORY_EVENTS.dragonsAwaken.objective, reward:'+3 Star Chips • 240 ◈', done:()=>STORY_EVENTS.dragonsAwaken.isDone(), storyId:'dragonsAwaken'},
    {chapter:'XLI', kind:'DUEL', icon:'⚔', title:'Arc 4 • Souls Beneath the Seal', desc:STORY_EVENTS.rescueFallenAllies.objective, reward:'+3 Star Chips • 280 ◈ • Blue-Eyes White Dragon', done:()=>STORY_EVENTS.rescueFallenAllies.isDone(), storyId:'rescueFallenAllies'},
    {chapter:'XLII', kind:'STORY', icon:'♛', title:'Arc 4 • The Legendary Dragons', desc:STORY_EVENTS.legendaryDragons.objective, reward:'+3 Star Chips • 320 ◈', done:()=>STORY_EVENTS.legendaryDragons.isDone(), storyId:'legendaryDragons'},
    {chapter:'XLIII', kind:'FINALE', icon:'✶', title:'Arc 4 • Break the Shadow Barrier', desc:STORY_EVENTS.breakShadowBarrier.objective, reward:'+3 Star Chips • 360 ◈ • Starfall Covenant', done:()=>STORY_EVENTS.breakShadowBarrier.isDone(), storyId:'breakShadowBarrier'},
    {chapter:'XLIV', kind:'STORY', icon:'♛', title:'Arc 5 • Grand Championship: The World Comes to Harbor', desc:STORY_EVENTS.grandChampionship.objective, reward:'+4 Star Chips • 340 ◈', done:()=>STORY_EVENTS.grandChampionship.isDone(), storyId:'grandChampionship'},
    {chapter:'XLV', kind:'DUEL', icon:'☠', title:'Arc 5 • The Sabotage Plot', desc:STORY_EVENTS.sabotagePlot.objective, reward:'+4 Star Chips • 380 ◈ • Mirror Force', done:()=>STORY_EVENTS.sabotagePlot.isDone(), storyId:'sabotagePlot'},
    {chapter:'XLVI', kind:'FINALE', icon:'✦', title:'Arc 5 • Side by Side with Yugi', desc:STORY_EVENTS.showcaseWithYugi.objective, reward:'+4 Star Chips • 420 ◈ • charm', done:()=>STORY_EVENTS.showcaseWithYugi.isDone(), storyId:'showcaseWithYugi'},
    {chapter:'XLVII', kind:'STORY', icon:'◈', title:'Arc 6 • Dawn of the Duel: The Millennium Memory World', desc:STORY_EVENTS.millenniumMemoryWorld.objective, reward:'+5 Star Chips • 400 ◈', done:()=>STORY_EVENTS.millenniumMemoryWorld.isDone(), storyId:'millenniumMemoryWorld'},
    {chapter:'XLVIII', kind:'DUEL', icon:'☠', title:'Arc 6 • Shadow King Zorc', desc:STORY_EVENTS.shadowKingZorc.objective, reward:'+5 Star Chips • 480 ◈ • Red-Eyes Black Dragon', done:()=>STORY_EVENTS.shadowKingZorc.isDone(), storyId:'shadowKingZorc'},
    {chapter:'XLIX', kind:'FINALE', icon:'✵', title:'Arc 6 • Dawn of the Duel & Ceremonial Battle', desc:STORY_EVENTS.dawnOfTheDuel.objective, reward:'+5 Star Chips • 600 ◈ • True Duelist’s Crest', done:()=>STORY_EVENTS.dawnOfTheDuel.isDone(), storyId:'dawnOfTheDuel'},
    {chapter:'L', kind:'RELICS', icon:'◎', title:'Millennium Items • The Ring’s Whisper, the Rod’s Reach', desc:STORY_EVENTS.ringAndRodTest.objective, reward:'+3 Star Chips • 340 ◈', done:()=>STORY_EVENTS.ringAndRodTest.isDone(), storyId:'ringAndRodTest'},
    {chapter:'LI', kind:'RELICS', icon:'⚖', title:'Millennium Items • Chambers of the Heart', desc:STORY_EVENTS.scaleAndKeyTrial.objective, reward:'+4 Star Chips • 380 ◈', done:()=>STORY_EVENTS.scaleAndKeyTrial.isDone(), storyId:'scaleAndKeyTrial'},
    {chapter:'LII', kind:'RELICS', icon:'◉', title:'Millennium Items • What the Eye Reads, What the Necklace Mourns', desc:STORY_EVENTS.eyeAndNecklace.objective, reward:'+5 Star Chips • 420 ◈ • charm', done:()=>STORY_EVENTS.eyeAndNecklace.isDone(), storyId:'eyeAndNecklace'},
    {chapter:'LIII', kind:'BONUS', icon:'⌁', title:'Interlude: Shadows Over Domino & Crescent Harbor', desc:STORY_EVENTS.interludeDomino.objective, reward:'+3 Star Chips • 420 ◈ • rooftop story duel', done:()=>STORY_EVENTS.interludeDomino.isDone(), storyId:'interludeDomino'},
    {chapter:'LIV', kind:'BONUS', icon:'≈', title:'Bonus Arc: The Sunken Temple of Starfall', desc:STORY_EVENTS.sunkenTemple.objective, reward:'+4 Star Chips • 520 ◈ • Tide-Seal trophy', done:()=>STORY_EVENTS.sunkenTemple.isDone(), storyId:'sunkenTemple'}
  ];
  const SIDE_QUESTS = [
    {id:'chips', title:'A Trail of Stars', desc:'Recover all eight Star Chips hidden around the isle.', done:()=>state.chipsFound.length >= CHIPS.length},
    {id:'shop', title:'Collector’s Cabinet', desc:'Buy three cards from Ivy’s binder.', done:()=>state.shopBuys >= 3},
    {id:'dates', title:'Every Corner of the Heart', desc:'Take a partner to all four date spots.', done:()=>PARTNER_IDS.some(id=>DATE_SPOTS.every(s=>state.relationships[id].datedSpots.includes(s.id)))},
    {id:'house', title:'Home Maker', desc:'Buy the cottage and finish every upgrade.', done:()=>state.house.owned && HOUSE_DEF.upgrades.every(u=>state.house.upgrades.includes(u.id))},
    {id:'shadow', title:'Shadow Breaker', desc:'Win three Shadow Games.', done:()=>Object.values(state.shadowWins).reduce((a,b)=>a+b,0) >= 3},
    {id:'duelists', title:'The Whole Circle', desc:'Defeat every world duelist at least once.', done:()=>npcs.every(n=>!!state.won[n.id])},
    {id:'rematch', title:'Harbor Regular', desc:'Win five rematches.', done:()=>state.rematchWins >= 5}
  ];
  const HARBOR_SIDE_QUESTS = [
    {id:'stolenAce',title:'The Stolen Ace',cast:'Yugi & Joey',unlock:()=>!!state.story.yugi,lockText:'Begin the main story and meet Yugi first.',steps:['Meet Yugi and Joey at the Crescent Harbor notice board. Joey explains that his family’s first tournament card vanished after a street debt collector cornered Niko. Ask what Joey remembers before following the trail.','Compare three accounts at the docks: a trader saw a marked sleeve, a ferry hand heard an argument, and a child saw Niko leave a food parcel. Decide which lead deserves trust, then find Niko by the warehouses.','Hear why Niko took the card and let Joey speak before answering. Choose mercy and arrange a safe repayment, or take Niko’s deck and leave the debt unresolved.'],coins:180,shards:1,choice:true},
    {id:'wingsOfPride',title:'Wings of Pride',cast:'Mai Valentine',unlock:()=>!!state.story.harborOath,lockText:'Complete The Harbor Oath to earn Mai’s trust.',steps:['After the Harbor Oath, meet Mai at the harbor docks. Her tournament pass was stolen, but she refuses to accuse the first Rare Hunter she sees. Reconstruct the last hour from her practice route.','Follow the scuffed sleeves from the pier to the east warehouse. Search the loading ledger, inspect a dropped Harpie feather charm, and ask the night clerk about a second set of footprints.','Confront the pass thief. Win a fair exhibition duel, return the pass without claiming the prize, and hear Mai explain why being trusted matters more than being rescued.'],coins:220,shards:1,affinity:'mai'},
    {id:'whispersPast',title:'Whispers of the Past',cast:'Ishizu & Millennium Necklace',unlock:()=>!!state.story.ringWhisper,lockText:'Reach the Millennium Ring chapter and hear its first warning.',steps:['Meet Ishizu at the old harbor foundations after the Ring’s warning. The Necklace shows three possible futures; ask her to distinguish a vision from a certainty before touching the stones.','Inspect the lighthouse glyph. Match its tide marks to the hour of the vision and record the name hidden in the reflection.','Inspect the market-arch glyph and compare it with your first clue. A frightened vendor asks you not to expose their family’s connection to the old ambush.','At the seawall, combine both readings and choose how to avert the predicted ambush while respecting the vendor’s confidence. Ishizu remembers whether Ultima honored the dead or used the vision as leverage.'],coins:240,shards:2,affinity:'ishizu'},
    {id:'undergroundAnte',title:'The Underground Ante Ring',cast:'Shadow & Moral Crossroads',unlock:()=>!!state.story.starfallBegins,lockText:'Unlock the Drowned Archive arc; the ring appears after the first Starfall omen.',steps:['When the Starfall omen appears, follow the warehouse’s altered lantern signal after dark. At the entrance, a lookout offers a bribe to turn away; decide whether to enter openly or gather names first.','Speak privately with three duelists who wagered prized cards. Learn which wagers were voluntary, which were coerced, and who is holding the original debt ledger.','Challenge the undefeated champion, then face the organizer with the evidence you collected. Choose to dismantle the circuit and return the cards—or take over the ring and inherit its leverage.'],coins:260,shards:2,choice:true},
    {id:'melodyTomorrow',title:'A Melody for Tomorrow',cast:'Tea & Serenity',unlock:()=>!!state.story.lampsLit,lockText:'Light at least one Harbor lamp in the Starfall arc.',steps:['After the first Harbor lamp is lit, meet Tea and Serenity at the tide pools. Gather three acoustic crystals, each responding to a different memory; let the friends decide which song belongs to the memorial.','Escort them toward the festival stage. Choose a safe route or a shorter exposed route, then calm a frightened child whose lantern was knocked into the surf.','Rival ambushers block the stage. Win the friendly exhibition without interrupting the performance, then help Tea and Serenity finish the song and dedicate it to the lost.'],coins:240,shards:2,affinity:'tea'},
    {id:'disgracedChampion',title:'The Disgraced Champion',cast:'Redemption & Rivalry',unlock:()=>!!state.story.grandChampionship,lockText:'Reach the Grand Championship arc to meet Bram backstage.',steps:['At the Grand Championship, find former finalist Bram backstage. Let him tell the whole story of the match-fixing accusation before asking him to return.','Build a practice deck from donated cards: choose a defensive opening, test it once, and encourage Bram to make one change himself rather than handing him a finished list.','Meet at the public exhibition. Choose to rebuild Bram’s confidence with a respectful duel and shared credit, or crush him in front of the crowd. The Journal records the choice and the spectators react later.'],coins:300,shards:2,choice:true}
  ];
  const ZONE_QUESTS = [
    {id:'midnightAuction',zone:'town',title:'The Card Shop’s Midnight Auction',cast:'Town Square • Ivy & Collectors',unlock:()=>!!state.story.harborOath,lockText:'Complete The Harbor Oath; Ivy will then share the auction clue.',steps:['After the Harbor Oath, hear Ivy’s concern at the Town Square stall. Interview two collectors and compare their receipts to identify a suspicious lot without accusing the whole market.','Enter the courtyard auction and catalogue three lots. Inspect sleeve wear, foil alignment, and the auctioneer’s ledger; keep evidence separate from rumor.','Present the evidence to Ivy and choose: expose the rigged lots to protect buyers, or outbid the collectors and claim the rare card while the scheme remains.'],coins:260,shards:2,choice:true},
    {id:'lanternsLost',zone:'boardwalk',title:'Lanterns for the Lost',cast:'Boardwalk Pier • Tea & Serenity',unlock:()=>!!state.story.lampsLit,lockText:'Light the first Harbor lamp; the memorial gathering follows.',steps:['Once the first Harbor lamp is lit, meet Tea and Serenity at the lighthouse pier at dusk. Ask whose names should be written on the lanterns and help prepare three without rushing the ceremony.','Carry the lanterns along the boardwalk. Choose a route around the slick boards, steady a lantern caught in the wind, and let Serenity decide when the first light is released.','Pier bullies try to disrupt the memorial. Drive them off in a friendly exhibition, then share the quiet sunset walk with Tea and Serenity. The romantic pier scene is added to Harbor House.'],coins:220,shards:1,affinity:'tea',duel:true},
    {id:'uninvitedGuests',zone:'estate',title:'Uninvited Guests at the Gate',cast:'Cliffside Estate • Harbor House',unlock:()=>!!state.house.owned,lockText:'Purchase Harbor House to establish the estate grounds and display your keepsakes.',steps:['With Harbor House owned, return to the Cliffside Estate and find the garden gate forced. Check the lock, ask the groundskeeper what was disturbed, and confirm no one is hurt before following the trail.','Track muddy prints past the hedges. Compare their direction with the trophy display and Millennium replicas; choose to secure the relics or bait the thieves with a decoy.','Confront the Rare Hunter trespassers before they escape. Win the duel, recover every keepsake, and decide whether to turn the intruders over or let them leave with a warning.'],coins:280,shards:2,duel:true},
    {id:'undefeatedTagTeam',zone:'coliseum',title:'The Undefeated Tag-Team',cast:'Tournament Coliseum • Yugi & Mai',unlock:()=>!!state.tournaments.shrine?.champion,lockText:'Win the Shrine Tournament to qualify for the Coliseum tag exhibition.',steps:['After becoming Shrine champion, sign the exhibition ledger at the Coliseum main stage. The registrar explains shared-field rules and asks Ultima to name a partner.','Choose Yugi or Mai. Talk through a practice signal and decide who will protect the opening turn; the chosen ally remembers whether Ultima listens or takes over.','Clear the tag exhibition together. Win the final match and let the stands see a real partnership rather than two duelists competing for the spotlight.'],coins:320,shards:2,choice:true},
    {id:'millenniumStone',zone:'forest',title:'Echoes of the Millennium Stone',cast:'Whispering Forest • Ishizu & Dark Magician Girl',unlock:()=>!!state.itemsEarned.ring,lockText:'Earn the Millennium Ring; its resonance reveals the forest runes.',steps:['With the Ring resonating, meet Ishizu and Dark Magician Girl beneath the mossy pillars. Ishizu warns that each rune is a memory, not a command; agree how to handle any painful vision before starting.','Decipher the eastern rune by matching its light pattern to the old stone inscription. Record the first fragment rather than forcing the stone open.','At the shrine-path rune, compare the second fragment with the Necklace’s warning. Dark Magician Girl asks Ultima to protect the spirits instead of treating them as a source of power.','Read the sakura hollow rune and the ancient altar rune in sequence. Combine all four fragments to open the spirit card cache, then choose whether to leave a card offering for the tomb’s keepers.'],coins:300,shards:3,affinity:'ishizu',card:16},
    {id:'cyberDuelist',zone:'neon',title:'Cyber-Duelist Underground',cast:'Neon Harbor City • Rogue AI',unlock:()=>!!state.story.starfallBegins,lockText:'The rogue AI activates after the Starfall breach begins.',steps:['Once Starfall begins, trace the arcade glitches through the neon cafe strip. Compare cabinet timestamps with street-terminal logs and ask Rebecca before disconnecting anything; a rushed shutdown could erase evidence.','Follow the corrupted signal to the elevated walkway. Isolate its relay, identify the voiceprint inside the code, and choose whether to preserve the AI’s memory fragment.','Confront the rogue AI duelist in the underground alley. Win the duel, shut down the hijack loop, and report what you learned to the affected arcade owners.'],coins:300,shards:2,duel:true,card:25},
    {id:'prototypeGauntlet',zone:'skytower',title:'Kaiba’s Ultimate Prototype Gauntlet',cast:'KaibaCorp Sky-Tower • Seto & Mokuba',unlock:()=>!!state.story.showcaseWithYugi,lockText:'Complete the Grand Championship showcase; Kaiba opens the prototype test afterward.',steps:['After the Grand Championship showcase, ask Mokuba to register you for the closed-door Solid Vision test. Read the safety briefing and select a deck; the prototype records your choice.','Review the holographic safety protocols with Seto on the skybridge. Find the simulator’s unstable response loop and decide whether to pause for a repair or accept the risk.','Survive the experimental boss simulator on the helipad. Win to earn the exclusive prototype card and payout; if defeated, Kaiba preserves the checkpoint for another attempt.'],coins:600,shards:3,duel:true,card:42}
  ];
  HARBOR_SIDE_QUESTS.push(...ZONE_QUESTS);
  function sideQuestState(id){if(!state.sideQuestLog||typeof state.sideQuestLog!=='object')state.sideQuestLog={};return state.sideQuestLog[id]||(state.sideQuestLog[id]={started:false,step:0,done:false,choice:null});}
  function sideQuestUnlocked(q){if(!q)return false;try{return typeof q.unlock!=='function'||!!q.unlock();}catch(_){return false;}}
  function sideQuestLockReason(q){return sideQuestUnlocked(q)?'':(q?.lockText||'Progress further through the story to reveal this rumor.');}
  // ---------------------------------------------------------------------------
  // 2v2 Tag-Team Duels & Coliseum Tag Ladder
  // ---------------------------------------------------------------------------
  function tagPartnerUnlocked(id) {
    if (['yugi','kaiba','joey'].includes(id)) return true;
    return (state.heroineBonds[id]?.affinity || 0) >= 10 || state.house.spouse === id || !!state.won[id];
  }
  function tagBanter(partnerId, kind) {
    const married = state.house.spouse === partnerId;
    const affection = state.heroineBonds[partnerId]?.affinity || 0;
    const warm = married || affection >= 50 || ['yugi','joey'].includes(partnerId);
    if (kind === 'shadow') return married
      ? `${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'Your partner'} pulls close and lowers her voice: “I love you, Ultima—but don’t let that shadow card become who you are. I’m fighting beside you, not behind you.”`
      : 'Yugi looks across the shared field: “Ultima! We said we’d win together—not by reaching for something that costs us ourselves.”';
    if (kind === 'overdrive') return warm
      ? `“Together,” ${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'your partner'} says, meeting Ultima’s eyes. “Whatever comes next, we face it on the same field.”`
      : `${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'Your partner'} nods sharply. “Sync complete. Finish this cleanly.”`;
    return state.reputation < 0
      ? `${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'Your partner'} glances at the crowd’s uneasy silence. “They remember your harder choices. Let’s give them a duel worth cheering.”`
      : warm
        ? `${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'Your partner'} smiles and raises her duel disk beside Ultima’s. “Side by side. Just like we promised.”`
        : `${partnerInfo(partnerId)?.name || heroineById(partnerId)?.name || 'Your partner'} raises a holographic duel disk. “Share the field, Ultima. Cover my monsters and I’ll cover yours.”`;
  }
  function openTagPartnerPicker(opts={}) {
    const list = TAG_PARTNERS.filter(p => tagPartnerUnlocked(p.id));
    if (!list.length) { toast('No tag partner available yet'); return; }
    const current = state.tagTeam?.partner || 'yugi';
    const cards = TAG_PARTNERS.map(p => {
      const ok = tagPartnerUnlocked(p.id), married = state.house.spouse === p.id;
      const aff = state.heroineBonds[p.id]?.affinity || 0;
      return `<button class="choice-button ${ok?'good':'neutral'}" data-tag-select="${p.id}" ${ok?'':'disabled'}><b>${esc(p.name)}${married?' ♥ SPOUSE':''}${current===p.id?' • LAST PARTNER':''}</b><small>${ok?(married?'Your wife shares the field with you.':aff?`Affinity ${aff}/100 • memory-aware tag banter`:'Unlocked ally • shared 8,000 LP pool'):'Unlock by building affinity, defeating them, or marriage.'}</small></button>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">2V2 TAG-TEAM DUEL • SHARED 8,000 LP • TAG SYNC GAUGE</div><h2>Choose Ultima’s Tag Partner</h2><p class="modal-sub">${esc(opts.title || 'Both duelists share one field and one life-point pool, alternating turns with the rival pair.')}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="choice-grid">${cards}</div><div class="duel-actions"><button class="secondary-button" data-close>CANCEL</button></div>`, 'wide');
    window.__tagContext = opts;
  }
  function openTagLadder() {
    const t = state.tagTeam || (state.tagTeam = {round:0,wins:0,champion:false,partner:'yugi'});
    const round = Math.min(TAG_LADDER.length - 1, Number(t.round) || 0), r = TAG_LADDER[round];
    const path = TAG_LADDER.map((x,i)=>`<div class="side-item ${i<round?'done':i===round?'current':''}"><span>${i<round?'✓':i===round?'▶':'○'}</span><div><b>${i+1}. ${esc(x.name)}</b><small>${esc(x.opp1)} & ${esc(x.opp2)} • +${x.coins} ◈ • Tag Trophy</small></div></div>`).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL TOURNAMENT COLISEUM • REPEATABLE 2V2 TAG LADDER • ROUND ${round+1}/${TAG_LADDER.length}</div><h2>Tag-Team Championship Ladder</h2><p class="modal-sub">Ultima and a chosen partner face a rival pair on the main stage. Wins and trophies save between rounds; a loss leaves the current round ready to retry.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="side-grid">${path}</div><div class="house-panel"><b>CHAMPIONSHIP RECORD:</b> ${t.wins} ladder clear${t.wins===1?'':'s'} • ${houseTrophies().filter(x=>x.name.startsWith('Tag-Team')).length} Tag-Team trophies on the Harbor House shelf.</div><div class="duel-actions"><button class="primary-button" data-tag-ladder-fight>SELECT PARTNER & ENTER ROUND ${round+1}</button><button class="secondary-button" data-close>BACK TO COLISEUM</button></div>`, 'wide');
  }
  function startTagDuel(partnerId, opts={}) {
    if (!tagPartnerUnlocked(partnerId)) return;
    const p = TAG_PARTNERS.find(x => x.id === partnerId); if (!p) return;
    state.tagTeam.partner = partnerId; save();
    const round = opts.ladder ? Math.min(TAG_LADDER.length - 1, Number(state.tagTeam.round)||0) : 0;
    const ladder = opts.ladder ? TAG_LADDER[round] : null;
    const opp1 = opts.opp1 || ladder?.opp1 || 'Rival Duelist';
    const opp2 = opts.opp2 || ladder?.opp2 || 'Rival Partner';
    const npc = {id:'tag_opponent', name:opp1, title:opts.title || ladder?.name || '2v2 Tag-Team Exhibition',
      theme:opts.theme || ladder?.theme || 'dragon',
      passive:{name:'Tag-Team Opposition', type:'atk', value:round*60, desc:`Rival pair synergy • +${round*60} ATK.`},
      art:'⚔', color:'#e7cc8a', quote:`“${opp1} & ${opp2} step onto the shared holographic platform. Two duel disks, one field, one 8,000 LP pool.”`};
    beginDuel(npc, {context:{type:'tag', partnerId, opp1, opp2, ladder:!!opts.ladder, round, storyId:opts.storyId, shadowTactic:opts.shadowTactic}});
    window.StarfallWorldData.tagPartner = partnerId;
    window.Starfall3D?.playTagCutIn?.(partnerId);
    toast(`Tag-Team • Ultima & ${p.name} vs ${opp1} & ${opp2}`);
  }
  function finishTagDuel(ctx, won) {
    const partner = TAG_PARTNERS.find(x => x.id === ctx.partnerId);
    const label = partner?.name || 'Your partner';
    if (!won) {
      save(); updateHud(); window.StarfallWorldData.tagPartner = '';
      showDuelResult(false, 'Tag-Team round held', `Ultima and ${label} lost this exchange, but no ladder progress or trophies are lost. The pair is ready to retry together.`, `<button class="primary-button" ${ctx.ladder?'data-open-tag-ladder':'data-close'}>${ctx.ladder?'RETURN TO TAG LADDER':'CONTINUE'}</button>`);
      return;
    }
    if (ctx.shadowTactic) {
      state.reputation -= 2; state.morality -= 1;
      state.majorChoices[`Tag Duel • Shadow Surge with ${label}`] = 'bad';
    } else state.majorChoices[`Tag Duel • Honor with ${label}`] = 'good';
    if (state.heroineBonds[ctx.partnerId]) state.heroineBonds[ctx.partnerId].affinity = Math.min(100, (state.heroineBonds[ctx.partnerId].affinity||0) + 3);
    if (ctx.ladder) {
      const r = TAG_LADDER[ctx.round], coins = coinBonus(r.coins);
      state.money += coins; state.duelCount++;
      state.house.trophies.push({name:`Tag-Team Trophy • ${r.name}`,glyph:'⚔',note:`Won alongside ${label} in the Coliseum Tag-Team Championship Ladder.`});
      state.tagTeam.round = ctx.round + 1;
      let complete = false;
      if (state.tagTeam.round >= TAG_LADDER.length) {
        state.tagTeam.round = 0; state.tagTeam.wins++; state.tagTeam.champion = true; complete = true;
        state.house.trophies.push({name:'Tag-Team Championship Crown',glyph:'🏆',note:'Ultima and his partner cleared the entire Coliseum Tag-Team Ladder.'});
      }
      save(); updateHud(); window.StarfallWorldData.tagPartner = '';
      showDuelResult(true, `${r.name} won`, `+${coins} Duel Coins • exclusive Tag-Team trophy added to the Harbor House display • ${esc(tagBanter(ctx.partnerId,'overdrive'))}${complete?' The Coliseum declares Ultima and his partner Tag-Team Champions!':''}`, `<button class="primary-button" data-open-tag-ladder>${complete?'REPLAY TAG LADDER':'NEXT TAG ROUND'}</button><button class="secondary-button" data-open-house>VIEW TROPHIES</button>`);
      return;
    }
    const coins = coinBonus(220); state.money += coins; state.duelCount++;
    save(); updateHud(); window.StarfallWorldData.tagPartner = '';
    showDuelResult(true, 'Tag-Team victory', `+${coins} Duel Coins • ${esc(tagBanter(ctx.partnerId,'overdrive'))}`, `<button class="primary-button" data-close>CONTINUE</button>`);
  }
  function showDuelFlash(partnerId) {
    const name = TAG_PARTNERS.find(p => p.id === partnerId)?.name || 'Tag Partner';
    const line = tagBanter(partnerId, 'overdrive');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">TAG FINISHER • PORTRAIT CUT-IN • ${esc(name.toUpperCase())} & ULTIMA</div><h2>United Overdrive</h2></div></div>${portraitHtml([name,'Ultima'],name,[[name,line],['Ultima','Together—now!']],line)}<p class="dialogue-copy">${esc(line)} +800 shared team LP and +1,200 ATK surge through both duel disks.</p><div class="duel-actions"><button class="primary-button" data-close-tag-cutin>RETURN TO THE DUEL →</button></div>`, 'wide story-modal');
  }
  function openRumorBoard(focus=''){
    const rows=HARBOR_SIDE_QUESTS.map(q=>{const r=sideQuestState(q.id),step=Math.min(r.step,q.steps.length-1),open=sideQuestUnlocked(q);return `<article class="rumor-card ${r.done?'done':''} ${open?'':'locked'}"><div class="rumor-head"><b>${r.done?'✓ ':open?'':'🔒 '}${esc(q.title)}</b><span class="tag">${esc(q.cast)}</span></div><p>${esc(!open?`LOCKED • ${sideQuestLockReason(q)}`:r.done?`Complete • ${q.coins} Duel Coins • ${q.shards} Card Shards`:r.started?`STEP ${step+1}/${q.steps.length} • ${q.steps[step]}`:q.steps[0])}</p><div class="rumor-progress"><i style="width:${r.done?100:r.started?Math.round(r.step/q.steps.length*100):0}%"></i></div><button class="${r.started&&!r.done?'primary-button':'secondary-button'}" data-sidequest-open="${q.id}" ${open?'':'disabled'}>${!open?'LOCKED':r.done?'REVIEW MEMORY':r.started?'OPEN ACTIVE QUEST':'PIN QUEST'}</button></article>`;}).join('');
    const selected=HARBOR_SIDE_QUESTS.find(q=>q.id===focus);
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR • RUMORS & SIDE QUESTS</div><h2>Notice board by the waterfront</h2><p class="modal-sub">Character-led, multi-step stories across all seven zones. Pin one, follow its ! marker on the World Map, and return here to advance. Your moral choices remain in the Journal.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>${selected?sideQuestModal(selected):''}<div class="rumor-grid">${rows}</div><div class="modal-footer"><span class="footer-note">${HARBOR_SIDE_QUESTS.filter(q=>sideQuestState(q.id).done).length}/${HARBOR_SIDE_QUESTS.length} SIDE QUESTS COMPLETE • REPUTATION ${state.reputation}</span><button class="secondary-button" data-close>BACK TO HARBOR</button></div>`, 'wide');
  }
  function sideQuestModal(q){
    const r=sideQuestState(q.id),step=Math.min(r.step,q.steps.length-1),line=state.reputation<0?'They have heard about the harsher choices Ultima made; the group watches his hands carefully.':state.reputation>0?'They remember Ultima choosing people over an easy win. Their welcome is warmer for it.':'The group waits to learn what kind of help Ultima will offer.';
    let body='';
    if(!sideQuestUnlocked(q))body=`<p class="dialogue-copy">This rumor has not opened yet.</p><div class="house-panel"><b>PREREQUISITE</b><p>${esc(sideQuestLockReason(q))}</p></div>`;
    else if(r.done)body=`<p class="dialogue-copy">Quest complete. ${r.choice?`Remembered choice: ${esc(r.choice)}.`:'The harbor remembers Ultima’s help.'}</p>`;
    else if(!r.started)body=`<p class="dialogue-copy">${esc(line)}</p><button class="primary-button" data-sidequest-start="${q.id}">PIN & BEGIN QUEST</button>`;
    else if(step<q.steps.length-1)body=`<p class="dialogue-copy"><b>Current objective ${step+1}/${q.steps.length}:</b> ${esc(q.steps[step])}</p><p class="consent-note">Complete this beat to record progress. Quest state saves between visits.</p><button class="primary-button" data-sidequest-step="${q.id}">COMPLETE OBJECTIVE ${step+1}</button>`;
    else if(q.duel&&!r.duelWon)body=`<p class="dialogue-copy"><b>Final objective:</b> ${esc(q.steps[step])}</p><p class="consent-note">Settle the confrontation in a real, no-stakes exhibition duel. A loss keeps this objective open for another attempt.</p><button class="primary-button" data-sidequest-duel="${q.id}">START EXHIBITION DUEL</button>`;
    else if(q.choice)body=`<p class="dialogue-copy"><b>Final objective:</b> ${esc(q.steps[step])}</p>${sideQuestChoiceButtons(q.id)}`;
    else body=`<p class="dialogue-copy"><b>Final objective:</b> ${esc(q.steps[step])}</p><button class="primary-button" data-sidequest-step="${q.id}">COMPLETE FINAL OBJECTIVE</button>`;
    return `<div class="house-panel rumor-focus"><div class="modal-kicker">${esc(q.cast.toUpperCase())} • ${r.started?`STEP ${Math.min(r.step+1,q.steps.length)}/${q.steps.length}`:'NEW QUEST'}</div><h3>${esc(q.title)}</h3>${body}<div class="prize-line"><span class="tag gold">+${q.coins} ◈</span><span class="tag teal">+${q.shards} CARD SHARD${q.shards===1?'':'S'}</span>${q.affinity?`<span class="tag violet">AFFINITY • ${esc(q.affinity)}</span>`:''}</div></div>`;
  }
  function sideQuestChoiceButtons(id){
    if(id==='stolenAce')return `<div class="choice-grid"><button class="choice-button good" data-sidequest-choice="stolenAce" data-choice="mercy"><b>SHOW MERCY • PAY OFF NIKO’S DEBT</b><small>Good memory • Yugi and Tea affinity • restore the family card safely.</small></button><button class="choice-button bad" data-sidequest-choice="stolenAce" data-choice="takeDeck"><b>TAKE HIS ENTIRE DECK</b><small>Ruthless memory • gain a rare card, but Niko’s debt remains.</small></button></div>`;
    if(id==='undergroundAnte')return `<div class="choice-grid"><button class="choice-button good" data-sidequest-choice="undergroundAnte" data-choice="dismantle"><b>DISMANTLE THE ANTE RING</b><small>Return the wagered cards and protect pressured duelists.</small></button><button class="choice-button bad" data-sidequest-choice="undergroundAnte" data-choice="takeOver"><b>TAKE OVER AS SHADOW CHAMPION</b><small>Gain a rare card and ruthless reputation; the circuit continues under Ultima.</small></button></div>`;
    if(id==='midnightAuction')return `<div class="choice-grid"><button class="choice-button good" data-sidequest-choice="midnightAuction" data-choice="expose"><b>EXPOSE THE RIGGED LOTS</b><small>Good memory • Ivy and the collectors remember Ultima protecting the shop.</small></button><button class="choice-button bad" data-sidequest-choice="midnightAuction" data-choice="outbid"><b>OUTBID THEM AT ANY COST</b><small>Ruthless memory • take a rare foil; the collectors remember the hard bargain.</small></button></div>`;
    if(id==='undefeatedTagTeam')return `<div class="choice-grid"><button class="choice-button good" data-sidequest-choice="undefeatedTagTeam" data-choice="yugi"><b>TAG WITH YUGI</b><small>Heart of the Cards • +Yugi affinity, crowd cheers.</small></button><button class="choice-button good" data-sidequest-choice="undefeatedTagTeam" data-choice="mai"><b>TAG WITH MAI</b><small>Harpie’s Wind • +Mai affinity, crowd cheers.</small></button></div>`;
    return `<div class="choice-grid"><button class="choice-button good" data-sidequest-choice="disgracedChampion" data-choice="rebuild"><b>REBUILD HIS CONFIDENCE</b><small>Play a respectful exhibition and give Bram room to return.</small></button><button class="choice-button bad" data-sidequest-choice="disgracedChampion" data-choice="crush"><b>CRUSH HIM IN PUBLIC</b><small>Win the crowd’s immediate attention; Bram and the townsfolk remember the cruelty.</small></button></div>`;
  }
  function startSideQuest(id){const q=HARBOR_SIDE_QUESTS.find(x=>x.id===id);if(!q)return;if(!sideQuestUnlocked(q)){toast(`Quest locked • ${sideQuestLockReason(q)}`);openRumorBoard(id);return;}const r=sideQuestState(id);if(r.done)return openRumorBoard(id);r.started=true;r.step=0;save();openRumorBoard(id);}
  function advanceSideQuest(id){const q=HARBOR_SIDE_QUESTS.find(x=>x.id===id),r=sideQuestState(id);if(!q||!r.started||r.done)return;if(r.step<q.steps.length-1)r.step++;else completeSideQuest(q,null);save();openRumorBoard(id);}
  const SIDE_QUEST_RIVALS = {
    wingsOfPride:['Rare Hunter Dock Ace','wind'], undergroundAnte:['Ante Ring Shadow Champion','rare'],
    melodyTomorrow:['Warehouse Ambush Captain','warrior'], disgracedChampion:['Bram • Public Exhibition','dragon'],
    lanternsLost:['Pier Bullies • Dock Brawlers','warrior'], uninvitedGuests:['Estate Trespasser • Rare Hunter','rare'],
    cyberDuelist:['Rogue AI Duelist • Neon Core','magic'], prototypeGauntlet:['Solid Vision Boss Simulator Ω','dragon']
  };
  function startSideQuestDuel(id){const q=HARBOR_SIDE_QUESTS.find(x=>x.id===id),r=sideQuestState(id);if(!q||!r.started||r.done||r.step!==q.steps.length-1)return;const [name,theme]=SIDE_QUEST_RIVALS[id]||['Exhibition Challenger','rare'];const rival={id:`side_${id}`,name,title:q.title,theme,passive:{name:'Exhibition Stakes',type:'atk',value:id==='prototypeGauntlet'?250:100,desc:id==='prototypeGauntlet'?'+250 ATK • Solid Vision boss':' +100 ATK.'},art:'⚔',color:'#b88059',rewardMoney:0};launchDuel(rival,{context:{type:'sidequest',questId:id}});}
  function finishSideQuestDuel(ctx,won){const q=HARBOR_SIDE_QUESTS.find(x=>x.id===ctx.questId),r=sideQuestState(ctx.questId);if(!q||!r.started||r.done)return;if(!won){save();showDuelResult(false,'Exhibition duel lost','No cards, coins, or quest progress are lost. The exhibition is ready to retry.',`<button class="primary-button" data-sidequest-duel="${q.id}">RETRY EXHIBITION</button><button class="secondary-button" data-rumor-board>RETURN TO RUMOR BOARD</button>`);return;}r.duelWon=true;if(q.duel)completeSideQuest(q,null);save();openRumorBoard(q.id);}
  function resolveSideQuestChoice(id,choice){const q=HARBOR_SIDE_QUESTS.find(x=>x.id===id),r=sideQuestState(id);if(!q||r.done)return;r.choice=choice;const good=['mercy','dismantle','rebuild','expose','yugi','mai'].includes(choice);const memoryKey=`Harbor Side Quest • ${q.title}`;state.majorChoices[memoryKey]=good?'good':'bad';state.dialogueChoices[memoryKey]=choice;if(good){state.reputation+=2;state.morality+=1;}else{state.reputation-=2;state.morality-=1;}completeSideQuest(q,choice);save();openRumorBoard(id);}
  function completeSideQuest(q,choice){
    const r=sideQuestState(q.id);if(r.done)return;r.done=true;if(choice)r.choice=choice;state.money+=q.coins;
    const lounge=state.house.lounge||(state.house.lounge={});lounge.cardShards=(lounge.cardShards||0)+q.shards;
    const bump=(id,n)=>{if(id&&state.heroineBonds[id])state.heroineBonds[id].affinity=Math.min(100,(state.heroineBonds[id].affinity||0)+n);};
    bump(q.affinity,q.id==='wingsOfPride'?18:10);
    if(q.id==='millenniumStone')bump('darkmagicianGirl',10);
    if(q.id==='lanternsLost'){bump('tea',8);bump('serenity',8);state.house.pierSceneUnlocked=true;}
    if(q.id==='undefeatedTagTeam'){
      const who=choice==='mai'?'mai':'yugi';bump(who,8);
      state.majorChoices[`Coliseum • Tag-Team with ${who==='mai'?'Mai':'Yugi'}`]='good';
    }
    if(q.id==='stolenAce'&&choice==='mercy'){bump('tea',8);state.majorChoices['Yugi & Joey • Stolen Ace mercy']='good';}
    if(['takeDeck','takeOver','outbid'].includes(choice)){const card=q.id==='stolenAce'?35:24;if(cardPool[card]&&!state.cards.includes(card))state.cards.push(card);}
    if(q.card!==undefined&&cardPool[q.card]&&!state.cards.includes(q.card))state.cards.push(q.card);
    if(q.id==='midnightAuction'){bump('ivy',8);if(choice==='expose')state.majorChoices['Town Square • Fair Auction']='good';}
    if(q.id==='wingsOfPride'){state.house.maiSunsetUnlocked=true;state.house.upgrades=state.house.upgrades||[];state.house.dailyGreetings=state.house.dailyGreetings||{};if(state.house.upgrades.includes('overlook'))state.house.dailyGreetings.mai='Mai invites Ultima to a private sunset conversation on the Harbor House balcony after he returns her pass. “You showed up without trying to claim credit. I appreciate that.”';}
    if(q.id==='melodyTomorrow'){bump('tea',8);bump('serenity',8);}
    if(q.id==='disgracedChampion'&&choice==='crush')state.majorChoices['Harbor townsfolk • Bram exhibition']='bad';
    state.majorChoices[`Side Quest • ${q.title}`]=q.choice&&!['yugi','mai'].includes(choice)?(choice==='expose'||choice==='mercy'||choice==='dismantle'||choice==='rebuild'?'good':'bad'):'good';
    save();updateHud();toast(`${q.title} complete • +${q.coins} Duel Coins • +${q.shards} Card Shards${q.card!==undefined?` • ${cardPool[q.card].name}`:''}`);
  }
  const campaignProgress = () => campaign.filter(q => q.done()).length;
  const championNames = () => Object.keys(TOURNAMENTS).filter(id=>state.tournaments[id].champion).map(id=>TOURNAMENTS[id].name);
  const shadowWinTotal = () => Object.values(state.shadowWins).reduce((a,b)=>a+b,0);
  const partnerDisplay = () => PARTNER_IDS.filter(id=>state.relationships[id].married).map(id=>partnerInfo(id).name);

  function getObjective() {
    const recoveries = recoveryList();
    if (recoveries.length) {
      const first = recoveries[0];
      const relic = relicById(first.item), holder = npcById(first.holder);
      if (relic && holder) {
        const more = recoveries.length > 1 ? ` (+${recoveries.length - 1} more relic${recoveries.length > 2 ? 's' : ''})` : '';
        return {kind:'RELICS', title:`Reclaim the ${relic.name}${more}`, text:`${holder.name} holds it after a relic duel or Shadow Game. Win a rematch with ${holder.name} to restore the bond and recover what was taken.`, reward:'Restore the relic bond'};
      }
    }
    const next = campaign.find(q => !q.done());
    if (next) {
      const ev = next.storyId ? storyEventById(next.storyId) : null;
      if (ev) {
        const spot = storySpotFor(ev);
        const available = !ev.isDone() && ev.unlock();
        const where = available && spot ? ` Go to ${ev.location}: ${spot.label}.` : '';
        return {kind:`CHAPTER ${next.chapter} • ${next.kind}`, title:ev.title, text:available ? `${ev.objective}${where}` : ev.unlockText, reward:next.reward};
      }
      return {kind:`CHAPTER ${next.chapter} • ${next.kind}`, title:next.title, text:next.desc, reward:next.reward};
    }
    return {kind:'POST-GAME', title:'The Isles Remember', text:'Every chapter is complete. Revisit any completed story scene from the journal, defend your relics, upgrade the cottage, and keep dueling for rare cards and coins.', reward:'Endless circuit'};
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function toast(text) {
    const el = $('#toast'); el.textContent = text; el.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(()=>el.classList.remove('show'), 3000);
  }
  function openModal(html, cls='') {
    modal.className = 'modal ' + cls;
    modal.innerHTML = html;
    backdrop.hidden = false;
    window.StarfallPortraits?.mount(modal);
    bindNewJourneyActions();
  }
  function closeModal() { window.StarfallPortraits?.unmount(); backdrop.hidden = true; if (state.started) save(); }
  const modalOpen = () => !backdrop.hidden;

  function updateHud() {
    const theme = activeTheme();
    $('#chipCount').textContent = String(state.chips).padStart(2, '0');
    $('#moneyCount').textContent = Number(state.money).toLocaleString();
    $('#cardCount').textContent = String(state.cards.length).padStart(2, '0');
    $('#deckSize').innerHTML = `${deckSize(theme)} <small>CARDS</small>`;
    $('#activeDeckLabel').textContent = state.deckSealed ? 'RESERVE DECK • SEALED' : DECKS[state.deck].name;
    const wins = state.duelCount + state.rematchWins + shadowWinTotal()*2 + Object.values(state.tournaments).reduce((a,t)=>a+t.wins*2,0);
    const level = 1 + Math.floor(wins / 4);
    $('#levelValue').textContent = String(level).padStart(2, '0');
    $('#xpFill').style.width = `${Math.max(8, ((wins % 4) / 4) * 100)}%`;
    const q = getObjective();
    $('#questKind').textContent = q.kind || 'CURRENT OBJECTIVE';
    $('#questTitle').textContent = q.title;
    $('#questText').textContent = q.text;
    $('#questReward').textContent = q.reward;
    document.querySelectorAll('.action-button').forEach(b => b.classList.toggle('active', false));
  }

  function npcAwareness(npc) {
    const known = [];
    const chapters = campaignProgress();
    const items = relicCount();
    const champs = championNames();
    const married = partnerDisplay();
    if (state.won[npc.id]) {
      known.push(`They remember losing to Ultima${state.rematchWins > 0 ? ' and hearing the harbor talk about the rematches' : ''}.`);
    } else if (npc.shadowTier) {
      known.push(state.shadowWins[npc.id] ? 'They remember the Shadow Game that ended in Ultima’s favor.' : 'They are still waiting for Ultima to accept the stakes.');
    }
    if (chapters > 0) known.push(`They know Ultima has completed ${chapters} of ${campaign.length} chapters.`);
    if (champs.length) known.push(`Word has reached them of ${champs.join(' and ')}.`);
    if (shadowWinTotal() > 0) known.push(`They have heard about ${shadowWinTotal()} Shadow Game ${shadowWinTotal()===1?'victory':'victories'} at the docks and ruins.`);
    if (items > 0) known.push(`They can sense ${items} Millennium ${items===1?'Item':'Items'} answering Ultima${npc.id==='yugi' && state.story.yugi ? ', including the Puzzle you carry together' : ''}.`);
    if (state.house.owned) known.push(`They know about the shared harbor cottage${state.house.upgrades.length ? ' and the work Ultima has put into it' : ''}.`);
    if (married.length) known.push(`They are aware that Ultima married ${married.join(' and ')}.`);
    if (state.reputation >= 4) known.push('They have noticed the harbor trusts Ultima.');
    if (state.reputation <= -3) known.push('They have heard the sharper rumors about Ultima and are careful around him.');
    if (state.deckSealed) known.push('They have heard Ultima’s advanced deck was sealed by a Rare Hunter.');
    if (state.story.harborOath) known.push('They have heard the Harbor Oath spoken beside the square.');
    if ((state.story.lampsLit || 0) > 0) known.push(`They know ${state.story.lampsLit} of the three story-lamps are burning.`);
    if (state.story.starfallBegins) known.push('They speak quietly about the silver seam that opened above Dark Ruins.');
    if (state.story.covenantDone) known.push('They know Ultima renewed the Starfall Covenant in the Drowned Archive.');
    const reaction = matureReaction(npc);
    if (reaction) known.push(reaction);
    return `${npc.unique || ''} ${known.join(' ')}`.trim();
  }

  // ---------------------------------------------------------------------------
  // Reputation & Soul Alignment, Choice Memory Logs, mature reactions
  // ---------------------------------------------------------------------------
  const MEMORY_LABELS = {
    'Yugi’s Plea':{good:'Answered Yugi’s plea as a friend, with no price.', neutral:'Agreed to help Yugi only on shared, practical terms.', bad:'Named a price before helping Yugi rescue his grandfather.'},
    'Harbor Oath':{good:'Spoke an oath of mutual protection before the harbor circle.', neutral:'Promised a fair, shared watch rather than an open-ended oath.', bad:'Called the harbor promise leverage and counted the cost in coins.'},
    'Rod’s Memory':{good:'Listened to the Rod’s warning and chose restraint.', neutral:'Treated the Rod’s memory as a tool to be weighed.', bad:'Used the Rod’s counsel as justification for a harder edge.'},
    'Ring’s Revelation':{good:'Shared the Ring’s revelation with Yugi and the harbor.', neutral:'Copied the route and kept the original for himself.', bad:'Sold fragments of the ruin route for coin.'},
    'Starfall Covenant':{open:'Opened the Drowned Archive to every islander.', shared:'Placed the Archive in a shared council of keepers.', sealed:'Sealed the Archive under Ultima’s sole authority.'},
    'Harbor Cottage':'Bought the Harbor Cottage / Villa with duel winnings.',
    'Virtual Firewall':{shield:'Diverted firewall power to save Tea and Serenity at a coin cost.', server:'Cut the main server and treated the trapped friends as a timing variable.', override:'Seized the firewall master key and left Tea and Serenity in the inner wing.'},
    'Causeway Sacrifice':{hold:'Forfeited exhibition points rather than risk Tea and Serenity.', force:'Played forbidden shadow power to tear open the wall and rescue them.'},
    'Big Five Ledger':{expose:'Published the Big Five ledger, including his own name.', bargain:'Traded the victims’ records for a clean exit and a settlement.'},
    'Dark Seal':{burn:'Burned the Dark Seal and paid in relic repairs to free every soul.', keep:'Kept the cursed Dark Seal as leverage while the souls stayed half-bound.'},
    'Championship Sabotage':{expose:'Exposed the sabotage and forfeited his showcase seed.', silence:'Buried the proof to keep the championship title and purse.'},
    'Zorc’s Bargain':{refuse:'Refused Zorc’s dark power and paid in cracked relic casing.', accept:'Took the Power of the Seal to win at any cost.'}
  };
  const dialogueMemoryLabel = tone => tone === 'good'
    ? 'helped without asking for a price'
    : tone === 'neutral' ? 'kept the exchange strictly fair' : 'exploited someone’s need for coins and a forbidden card';
  const alignmentScore = () => {
    const tones = Object.values(state.dialogueChoices || {});
    const good = tones.filter(t => t === 'good').length;
    const bad = tones.filter(t => t === 'bad').length;
    return Math.max(-100, Math.min(100, (state.morality || 0) * 13 + (state.reputation || 0) * 5 + (good - bad) * 7));
  };
  const alignmentTier = () => {
    const s = alignmentScore();
    if (s >= 45) return {name:'Noble Protector', tone:'teal', desc:'The harbor knows Ultima keeps his word even when mercy costs him coins, titles, or ease.'};
    if (s >= 15) return {name:'Steadfast Ally', tone:'teal', desc:'Ultima can be sharp, but friends and strangers alike know where his heart stands.'};
    if (s >= -14) return {name:'Measured Duelist', tone:'gold', desc:'Fair terms, clear accounts, and a soul still unclaimed by either side.'};
    if (s >= -45) return {name:'Cunning Opportunist', tone:'danger', desc:'People have learned to read the fine print when Ultima offers help.'};
    return {name:'Ruthless Pragmatist', tone:'danger', desc:'Fear travels faster than gossip now. Some rivals admire the edge; friends fear losing him to it.'};
  };
  function choiceMemoryLog(npcId) {
    const npc = npcById(npcId);
    if (!npc) return [];
    const log = [], own = state.dialogueChoices?.[npcId];
    if (own) log.push({tone:own, text:`Witnessed directly: Ultima ${dialogueMemoryLabel(own)} when ${npc.name} needed help.`});
    for (const [key, val] of Object.entries(state.majorChoices || {})) {
      if (key === npc.name) continue;
      const tournamentMemory=/^(Tournament|Starfall Legends) •/.test(key)
        ? (val==='bad'?`Used a Millennium Shadow Surge in ${key.replace(/^Tournament • |^Starfall Legends • /,'')}, taking a combat advantage at a cost to trust.`:`Won ${key.replace(/^Tournament • |^Starfall Legends • /,'')} cleanly and kept the match within the rules.`)
        : null;
      const desc = (typeof MEMORY_LABELS[key] === 'object' ? MEMORY_LABELS[key][val] : MEMORY_LABELS[key]) || tournamentMemory || (typeof val === 'string' ? `${key}: ${val}` : null);
      if (!desc) continue;
      const close = ['yugi','tea','joey','tristan','mai','serenity','ishizu','rebecca','darkMagicianGirl','mira','ivy','pegasus','sol','orin'].includes(npcId);
      const darkWord = /seized|exploited|left|buried|took|sealed|price|dark|leverage/i.test(desc);
      const rival = !!npc.shadowTier || ['kestrel','vivian','special','hunter','pegasus'].includes(npcId);
      if (close || rival || (darkWord && state.reputation <= 0)) {
        const forgiven = !!state.epilogue?.forgiven?.[key];
        log.push({tone:forgiven?'good':(/good|open|shared|burn|expose|refuse|shield|hold/i.test(val||'') ? 'good' : /bad|sealed|keep|silence|accept|override|server|force/i.test(val||'') ? 'bad' : 'neutral'),
          text:`${close ? 'Stood beside Ultima for' : rival ? 'Heard about' : 'Word reached ' + npc.name + ' of'} ${key}: ${desc}${forgiven?' • AMENDS OFFERED; forgiveness remains theirs to choose.':''}`});
      }
    }
    const others = Object.entries(state.dialogueChoices || {}).filter(([id]) => id !== npcId && npcById(id));
    if (others.length && (state.reputation <= -3 || state.reputation >= 4)) {
      const sample = others.slice(-2).map(([id,tone]) => `${npcById(id).name} (${dialogueMemoryLabel(tone)})`).join('; ');
      log.push({tone:state.reputation >= 4 ? 'good' : 'bad', text:`Harbor word of Ultima's other bargains: ${sample}.`});
    }
    if (state.house.spouse && npcId !== state.house.spouse) log.push({tone:'good', text:`Knows Ultima married ${spouseName()} at the Harbor House.`});
    return log.slice(0, 6);
  }
  const HEROINE_ALIGNMENT_REACTIONS = {
    tea:'“I know you carry more than you say, Ultima. Every dark shortcut leaves a mark on you, and I worry about your soul—not your winning record.”',
    serenity:'“I’m not frightened of your strength. I’m frightened of you feeling like you have to become colder to protect us. You can tell me when it hurts.”',
    mai:'“Don’t dress it up as necessity. When you take the ruthless answer, I want to know who you think you’re protecting—and who you’re really punishing.”',
    ishizu:'“A vision can warn you of a storm, but it cannot make you cruel. Pull back from the edge, Ultima. The future is still yours to choose.”',
    rebecca:'“I can account for every coin and every card. I cannot balance a soul. When the numbers say you paid too much of yourself, I will tell you.”',
    vivian:'“I built my name on winning clean. If you keep choosing power over people, don’t expect me to call it strategy—or to stand quietly beside it.”',
    darkMagicianGirl:'“Magic bends toward whoever holds it. I’ve seen kind hearts turn sharp when they thought they had no other choice. Please don’t make the dark your shortcut.”',
    mira:'“You can chart a hard road without becoming the map’s coldest line. Tell me where you’re hurting, and let me walk beside you.”',
    ivy:'“Coins I can count, Ultima. The look in your eyes after a ruthless bargain is the one thing in my shop I can’t price.”',
    whimsy:'“You don’t have to turn the whole story into a tragedy to prove you’re strong. Come back to me as yourself, not as a shadow with a grin.”',
    necrova:'“The valley knows the difference between a hard choice and a dark one. I will not flatter you for walking toward the dark.”',
    sienna:'“I draw warnings on my maps so people can choose. You keep choosing the sharpest path—I only ask that you leave yourself a way home.”',
    maren:'“A watch kept out of fear becomes a cage. Share the burden before it teaches you to lock the door.”',
    vesper:'“Wind rewards boldness, not cruelty. You’re still the best duelist I know—don’t let the circuit be the thing that hardens you.”'
  };
  const RIVAL_ALIGNMENT_REACTIONS = {
    hunter:'“Now you smell like the docks after a bad storm. Respect—and a healthy fear. The shadow recognizes its own.”',
    special:'“Ah. There it is. The edge beneath the courtesy. Arcana respects a duelist who finally stops pretending.”',
    kestrel:'“You got meaner. The crowd loves it, and I’m not sure whether to cheer or keep my distance.”',
    pegasus:'“I once mistook power for elegance. You are learning the same lesson—let us hope you learn it faster than I did.”',
    vivian:HEROINE_ALIGNMENT_REACTIONS.vivian,
    rebecca:HEROINE_ALIGNMENT_REACTIONS.rebecca
  };
  function matureReaction(npc) {
    const tier = alignmentTier();
    if (npc.id === 'yugi') {
      if (tier.name === 'Ruthless Pragmatist' || tier.name === 'Cunning Opportunist')
        return 'Yugi watches Ultima for a long moment, the Puzzle heavy in his hand. “I’m not asking you to be spotless. I’m asking you not to disappear into the dark while I’m still standing next to you. Every time you take the colder answer, I lose a little more of the friend who came to the square for me. Tell me you’re still in there.”';
      if (tier.name === 'Noble Protector')
        return 'Yugi smiles, but it is an honest, tired smile. “I know what those choices cost you. I see the tab in the quiet moments. Just don’t carry it alone—that’s what friends are for.”';
      return 'Yugi studies Ultima’s face, then nods once. “You’ve kept your footing. I’m glad. Whatever the next bracket throws at us, I want the same person beside me.”';
    }
    if (HEROINE_ALIGNMENT_REACTIONS[npc.id]) {
      if (tier.name === 'Ruthless Pragmatist' || tier.name === 'Cunning Opportunist') return HEROINE_ALIGNMENT_REACTIONS[npc.id];
      if (tier.name === 'Noble Protector') return `${npc.name} has noticed how often Ultima chooses the harder, kinder road. “You keep paying for people you barely know,” they say softly. “I hope someone remembers to look after you, too.”`;
    }
    if (RIVAL_ALIGNMENT_REACTIONS[npc.id] && (tier.name === 'Ruthless Pragmatist' || tier.name === 'Cunning Opportunist'))
      return RIVAL_ALIGNMENT_REACTIONS[npc.id];
    if (tier.name === 'Ruthless Pragmatist') return `${npc.name} has heard the sharper stories and keeps one eye on Ultima’s hands.`;
    if (tier.name === 'Noble Protector') return `${npc.name} speaks of Ultima with the quiet respect of someone who has seen him keep a promise when it was expensive.`;
    return '';
  }
  function memoryLogHtml(npcId) {
    const npc = npcById(npcId);
    if (!npc) return '';
    const entries = choiceMemoryLog(npcId), tier = alignmentTier();
    return `<div class="house-panel"><h3 class="journal-section-title">MEMORY LOG • ${esc(npc.name.toUpperCase())}</h3>
      <p class="consent-note"><b>Soul Alignment observed:</b> ${esc(tier.name)} (${alignmentScore() >= 0 ? '+' : ''}${alignmentScore()}). ${esc(matureReaction(npc))}</p>
      ${entries.length ? `<div class="memory-list">${entries.map(e=>`<div class="memory-entry ${e.tone}"><span>${e.tone==='good'?'✦':e.tone==='bad'?'☠':'◈'}</span><p>${esc(e.text)}</p></div>`).join('')}</div>` : '<p class="modal-sub">No specific bargains recorded yet. This character is still forming an opinion of Ultima.</p>'}
      </div>`;
  }
  function openNpcDossier(id) {
    const npc = npcById(id);
    if (!npc) return;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CHOICE MEMORY • DOSSIER • SOUL ALIGNMENT</div><h2>${esc(npc.name)} remembers</h2><p class="modal-sub">A character-specific log of the good and bad choices they witnessed or heard about. Nothing here changes what you earned or spent.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([npc.name,'Ultima'],npc.name,[[npc.name,matureReaction(npc) || npc.unique || '']],'')}
      ${memoryLogHtml(id)}
      <div class="modal-footer"><span class="footer-note">ALIGNMENT ${esc(alignmentTier().name.toUpperCase())} • ${alignmentScore()} • ${Object.keys(state.dialogueChoices||{}).length} PERMANENT NPC CHOICES</span><button class="secondary-button" data-close>BACK TO JOURNAL</button></div>`, 'wide');
  }

  function showJournal() {
    const items = campaign.map(q => `<div class="journal-item"><div class="journal-icon">${q.icon}</div><div><span class="journal-chapter">CHAPTER ${q.chapter} • ${q.kind}</span><b>${esc(q.title)}</b><p>${esc(q.desc)}</p></div><span class="journal-state ${q.done()?'done':''}">${q.done()?'COMPLETE':'IN PROGRESS'}</span></div>`).join('');
    const sides = SIDE_QUESTS.map(s => `<div class="side-item ${s.done()?'done':''}"><span>${s.done()?'✓':'○'}</span><div><b>${esc(s.title)}</b>${esc(s.desc)}</div></div>`).join('');
    const rumorTracker=HARBOR_SIDE_QUESTS.map(q=>{const r=sideQuestState(q.id),step=Math.min(r.step,q.steps.length-1),open=sideQuestUnlocked(q);return `<div class="side-item ${r.done?'done':''} ${open?'':'locked'}"><span>${r.done?'✓':!open?'🔒':r.started?'▶':'○'}</span><div><b>${esc(q.title)} • ${esc(q.cast)}</b><small>${esc(!open?`Locked • ${sideQuestLockReason(q)}`:r.done?`Complete${r.choice?` • choice: ${r.choice}`:''}`:r.started?`Objective ${step+1}/${q.steps.length}: ${q.steps[step]}`:'Unstarted • pin at the Crescent Harbor rumor board')}</small></div><button class="secondary-button" data-sidequest-open="${q.id}" ${open?'':'disabled'}>${!open?'LOCKED':r.done?'REVIEW':'TRACK'}</button></div>`;}).join('');
    const rels = PARTNER_IDS.map(id => {
      const p = partnerInfo(id), r = state.relationships[id];
      return `<div class="relationship-row"><b>${p.name}</b><span>${'♥'.repeat(r.affection)}${'♡'.repeat(5-r.affection)}</span><small>${esc(partnerStatus(id))}</small><button class="secondary-button" data-relationship="${id}">OPEN HEART</button></div>`;
    }).join('');
    const heroineRows = HEROINE_PROFILES.map(h => {
      const b = state.heroineBonds[h.id];
      return `<div class="relationship-row heroine-row"><b>${esc(h.name)}${state.house.spouse===h.id?' ♥':''}</b><span class="affinity-inline">${b.affinity}/100</span><small>${esc(h.arc)} • ${b.scenes.length}/3 heart-to-hearts • ${b.questDone?'quest complete':'quest available'}${state.house.spouse===h.id?' • SPOUSE AT HARBOR HOUSE':''}</small><div class="affinity-meter compact"><span style="width:${b.affinity}%"></span></div><button class="secondary-button" data-heroine-open="${h.id}">OPEN STORY</button></div>`;
    }).join('');
    const permanent = Object.keys(state.majorChoices).length ?
      `<h3 class="journal-section-title">PERMANENT CHOICES</h3><div class="choice-summary">${Object.entries(state.majorChoices).map(([k,v])=>`<span class="tag ${v==='good'?'teal':v==='bad'?'danger':'gold'}">${esc(k)} • ${esc(v)}</span>`).join('')}</div>` : '';
    const postgameEvents=['echoesWronged','unsealedRemnant','duelistLegacy'].map(id=>STORY_EVENTS[id]);
    const tournamentJournal=Object.values(TOURNAMENTS).map(t=>`<div class="side-item ${state.tournaments[t.id]?.champion?'done':''}"><span>${state.tournaments[t.id]?.champion?'🏆':'○'}</span><div><b>${esc(t.name)} • ${t.rounds.length} rounds</b>${esc(t.desc)}<div style="margin-top:7px"><button class="secondary-button" data-bracket-open="${t.id}" ${t.unlock&&!t.unlock()?'disabled':''}>VIEW BRACKET / REPLAY</button></div></div></div>`).join('');
    const postgameTracker=`<h3 class="journal-section-title">POST-GAME • THE ISLES REMEMBER</h3><div class="arc-summary"><b>EPILOGUE PROGRESS • ${postgameEvents.filter(e=>e.isDone()).length}/3 QUESTS • ${Object.values(state.epilogue?.dates||{}).reduce((a,n)=>a+n,0)} DATES • ${state.epilogue?.monument?'MONUMENT RAISED':'MONUMENT AWAITING'} • ${state.epilogue?.legendsWon?'LEGENDS CHAMPION':'EXHIBITION OPEN'}</b><span>The harbor keeps living after the finale. Revisit your choices, join Yugi and Ishizu against the counterfeit relic, and teach the next generation what a duel should mean.</span></div><div class="side-grid">${postgameEvents.map(e=>`<div class="side-item ${e.isDone()?'done':''}"><span>${e.isDone()?'✓':'○'}</span><div><b>${esc(e.title)}</b>${esc(e.objective)}<div style="margin-top:7px"><button class="secondary-button" data-open-story="${e.id}" ${e.unlock()?'':'disabled'}>${e.isDone()?'REVISIT':'BEGIN QUEST'}</button></div></div></div>`).join('')}</div><div class="house-panel"><h3 class="journal-section-title">HOME LIFE & TROPHIES</h3><p class="modal-sub">${state.house.owned?`Harbor House owned • ${spouseName()?`married to ${esc(spouseName())}`:'unmarried'} • ${Object.values(state.epilogue?.homeActivities||{}).reduce((a,n)=>a+n,0)} shared home activities • ${houseTrophies().length} trophies`:'Buy the Harbor House to unlock morning coffee, yard sparring, and repeatable harbor dates.'}</p><button class="secondary-button" data-open-house>OPEN HARBOR HOUSE</button><div class="duel-actions">${['lanternWalk','moonlitPier','starlightOverlook'].map(id=>`<button class="secondary-button" data-postgame-date="${id}" ${state.house.owned&&state.house.spouse?'':'disabled'}>REPLAY ${id==='lanternWalk'?'LANTERN GARDEN':id==='moonlitPier'?'MOONLIT PIER':'STARLIGHT OVERLOOK'} DATE</button>`).join('')}${state.epilogue?.legendsWon?`<button class="primary-button" data-true-finale>REPLAY DAWN OVER STARFALL ISLES</button>`:''}</div></div><h3 class="journal-section-title">INTERACTIVE CHAMPIONSHIP BRACKETS • REPLAY ANY COMPLETED RUN</h3><div class="side-grid">${tournamentJournal}</div><div class="house-panel"><h3 class="journal-section-title">STARFALL LEGENDS EXHIBITION • SIX-ROUND ENDGAME</h3><p class="modal-sub">${state.epilogue?.legendsRound||0}/6 rounds cleared • ${state.epilogue?.legendsWon?'Champion':'progress saved between matches'} • golden trophies and rare foil prizes.</p><button class="primary-button" data-legends-start ${state.story.dawnOfTheDuel?'':'disabled'}>${state.epilogue?.legendsWon?'VIEW / REPLAY EXHIBITION':'CONTINUE STARFALL LEGENDS'}</button></div>`;
    const chronicleEntries = (Array.isArray(state.storyLog) ? state.storyLog : []).filter(e => e && e.id && storyEventById(e.id));
    const chronicle = chronicleEntries.length
      ? `<h3 class="journal-section-title">STORY CHRONICLE • COMPLETED SCENES • REPLAY ANY</h3><div class="side-grid">${chronicleEntries.map(e => { const ev = storyEventById(e.id); return `<div class="side-item done"><span>✦</span><div><b>${esc(ev.title)}</b>${esc(e.log || ev.log)}<div style="margin-top:7px"><button class="secondary-button" data-story-replay="${esc(e.id)}">REVISIT SCENE</button></div></div></div>`; }).join('')}</div>` : '';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">FIELD NOTES • ${campaignProgress()} / ${campaign.length} CHAPTERS • ${storyDoneCount()} STORY SCENES • ${championNames().length} TITLES</div><h2>Adventurer's journal</h2><p class="modal-sub">Ultima’s progress across Starfall Isles. Every chapter and side activity is available whenever you choose.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <h3 class="journal-section-title">MAIN STORY • STARFALL ISLAND TOURNAMENT → HARBOR CITY FINALS</h3><div class="arc-summary"><b>ARC ONE • STARFALL ISLAND TOURNAMENT</b><span>Stand with Yugi, collect tournament-only Star Chips, and save his grandfather’s soul from Pegasus’s Shadow Game.</span><b>ARC TWO • HARBOR CITY FINALS</b><span>Face Rare-Card hunters with Yugi and uncover the ancient shadow magic beneath the harbor.</span></div><div class="journal-list">${items}</div>
       ${chronicle}${postgameTracker}
      <h3 class="journal-section-title">HOME & MARRIAGE • HARBOR COTTAGE / VILLA</h3><div class="arc-summary"><b>${esc(HOUSE_DEF.name.toUpperCase())} • ${state.house.owned?'OWNED':'NOT YET OWNED'}</b><span>${state.house.owned ? `${state.house.upgrades.length}/${HOUSE_DEF.upgrades.length} improvements • ${villaReady()?'Villa complete':'Add the Relic Gallery, Trophy Shelf, and Coastal Overlook Bench'} • ${state.inventory.promiseRing?'Promise Ring ready':'Promise Ring locked'} • ${spouseName()?`Married to ${spouseName()}`:'No spouse yet'}` : `Purchase with Duel Coins (◈ ${HOUSE_DEF.price.toLocaleString()}) to restore duel spirit, display trophies, invite heroines for private evenings, and unlock the Promise Ring.`}</span></div>
       <h3 class="journal-section-title">SIDE ACTIVITIES</h3><div class="side-grid">${sides}</div><div class="house-panel"><h3 class="journal-section-title">HARBOR RUMORS & ZONE SIDE QUESTS • ${HARBOR_SIDE_QUESTS.filter(q=>sideQuestState(q.id).done).length}/${HARBOR_SIDE_QUESTS.length}</h3><p class="modal-sub">Track each current objective, its character cast, and permanent moral outcomes. A glowing notice-board marker waits in Crescent Harbor.</p><div class="side-grid">${rumorTracker}</div><button class="primary-button" data-rumor-board>OPEN HARBOR RUMOR BOARD</button></div>
      <h3 class="journal-section-title">RELATIONSHIPS • ADULT CHARACTERS • NON-GRAPHIC</h3><p class="modal-sub">Existing independent romance, home, and family systems remain available. Every adult heroine also has an individual 0–100 affinity, a personal side-quest, branching trust responses, and three escalating heart-to-heart scenes.</p><div class="relationship-list" style="margin-top:10px">${rels}</div><h3 class="journal-section-title">HEROINE AFFINITY • PERSONAL QUESTS & HEART-TO-HEARTS</h3><div class="relationship-list">${heroineRows}</div>${permanent}
       <div class="modal-footer"><span class="footer-note">DUEL COINS ${state.money} • STAR CHIPS ${state.chips} • CARD SHARDS ${state.house.lounge?.cardShards||0} • RELICS ${relicCount()}/7 • REPUTATION ${state.reputation}</span><div class="duel-actions"><button class="primary-button" data-open-world-map>⌖ WORLD MAP & FAST TRAVEL</button><button class="secondary-button" data-reset-journey>RESET / START NEW JOURNEY</button><button class="secondary-button" data-close>BACK TO EXPLORE</button></div></div>`, 'wide');
  }

  function showCollection() {
    const theme = activeTheme();
    const deckButtons = ['grave','toon'].map(id => {
      const count = ownedDeckIds(id).length;
      return `<button class="deck-button ${theme===id?'active':''}" data-deck="${id}" ${state.deckSealed?'disabled':''}><b>${DECKS[id].name}</b><small>${count} owned • ${deckSize(id)}-card battle deck</small></button>`;
    }).join('');
    const reserveNote = state.deckSealed ? `<button class="deck-button ${theme==='reserve'?'active':''}" disabled><b>Reserve Deck</b><small>Advanced decks sealed • recover at Ivy’s for 200 coins or defeat the Hunter</small></button>` : '';
    const cards = [...state.cards].sort((a,b) => (cardPool[a].theme.localeCompare(cardPool[b].theme)) || cardPool[b].stars - cardPool[a].stars).map(id => {
      const c = cardPool[id], inDeck = theme !== 'reserve' && (c.theme === theme || c.theme === 'generic'), foil=state.foilCards?.includes(id);
      return `<article class="collect-card ${inDeck?'in-deck':''} ${foil?'foil-card':''}"><span class="card-rarity">${foil?'✦ FOIL • ':''}${c.rarity}</span><div class="art ${c.theme}">${c.icon}</div><div class="stars">${'✦'.repeat(c.stars) || '✧'}</div><b>${esc(c.name)}</b><small>${c.type.toUpperCase()}${c.atk ? ` • ${c.atk} ATK` : ''} • ${c.cost} ENERGY</small>${inDeck?'<span class="in-deck-mark">IN ACTIVE DECK</span>':''}<p class="card-desc">${esc(c.desc)}</p></article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">ULTIMA’S FIELD GUIDE • ${state.cards.length} UNIQUE CARDS • DUEL COINS ${state.money}</div><h2>Gravekeeper & Toon Collection</h2><p class="modal-sub">Choose which archetype Ultima brings into the next duel. Both starting builds are tournament-ready; the Reserve Deck appears only if a Rare Hunter seals your advanced decks.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${state.deckSealed?`<p class="consent-note">Your advanced decks are sealed. Win against the Hooded Rare Hunter in a Shadow Game or pay 200 duel coins at Ivy’s shop to recover them.</p>`:''}
      <div class="collection-header"><div class="deck-select">${deckButtons}${reserveNote}</div><div><span class="tag gold">ULTIMA • AGE 25</span> <span class="tag teal">TURN 1 FIELD ABILITY</span></div></div>
      <p class="modal-sub">Special ability — <b style="color:var(--gold)">Threshold Dominion</b>: at the start of every duel, Ultima automatically activates Necrovalley with the Gravekeeper deck or Toon World with the Toon deck. No energy is spent. Story trials and spirit duels may require a specific deck.</p>
      <div class="collection-grid" style="margin-top:14px">${cards}</div>
      <div class="modal-footer"><span class="footer-note">ACTIVE: ${theme==='reserve'?'RESERVE DECK':DECKS[theme].name.toUpperCase()} • ${deckSize(theme)} CARDS • EACH CARD DUPLICATES TO FILL THE DECK</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }

  function showRelics() {
    const cards = RELICS.map(r => {
      const owned = !!state.items[r.id];
      const rec = owned ? null : recoveryList().find(x => x.item === r.id);
      const holderName = rec ? (npcById(rec.holder)?.name || 'its holder') : '';
      const lostText = rec ? `Lost • reclaim from ${holderName}` : (state.itemsEarned[r.id] ? 'Lost • win a rematch with its holder' : 'Not yet discovered');
      return `<article class="relic-card ${owned?'owned':''}"><div class="relic-glyph">${r.glyph}</div><div><b>${r.name}</b><small>${owned ? `Alter ego: ${r.alter}` : lostText}</small><p class="relic-voice">${owned ? esc(r.talking) : (state.itemsEarned[r.id] ? 'The item is silent, separated from Ultima until reclaimed.' : 'The item is silent, waiting somewhere in the story.')}</p>${owned?`<button class="secondary-button" data-relic-voice="${r.id}">SPEAK WITH ${r.alter.toUpperCase()}</button>`:''}</div></article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">MILLENNIUM ITEMS • ${relicCount()} / 7 • ALTER EGOS SPEAK ONLY TO ULTIMA</div><h2>The Seven Relics</h2><p class="modal-sub">Each relic carries an alter ego that advises, challenges, or warns—but never controls Ultima. Ultima remains the author of every choice.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="relic-grid">${cards}</div><div class="modal-footer"><span class="footer-note">RELICS ARE EARNED THROUGH YUGI’S STORY, SHADOW GAMES, AND TOURNAMENTS.</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  const RELIC_CONTEXT = {
    puzzle: {
      early:'“The harbor is watching to see what kind of friend you are. Do not perform for them. Simply be one.”',
      mid:'“Yugi carries his grandfather’s absence quietly. Check on him when the duels are over, not only when they begin.”',
      lamps:'“Three lamps are burning because you answered what guarded them. Remember that the next darkness will ask a different question.”',
      late:'“You held a promise open for others to choose. I have seen kingdoms built on less courage.”'
    },
    eye: {
      early:'“Your choices are visible even when you think no one is looking. That is not a threat. It is an invitation to be someone you recognize.”',
      mid:'“I see the shape of Voss in the dark below. He is not a monster. That will make him harder to answer.”',
      lamps:'“Every lamp you lit changed the color of someone’s tomorrow. I can see them one by one.”',
      late:'“You chose a story larger than your own comfort. I am still learning what to call that. Perhaps simply: good.”'
    },
    rod: {
      early:'“You have not asked me for power once. It is beginning to feel like a challenge.”',
      mid:'“Down in the dark, Voss will speak of order. He means it. That does not make him right.”',
      lamps:'“Three lamps. Three answers. You are becoming inconveniently difficult to predict.”',
      late:'“A cage built from good intentions is still a cage. You saw that. Most people never do.”'
    },
    ring: {
      early:'“Secrets are heavy things. You can carry one, but carrying it alone is a bad habit.”',
      mid:'“The page I showed you is only the first secret. The Archive is full of things people buried for their own good.”',
      lamps:'“Every lamp is a little theft from the dark. I approve.”',
      late:'“You gave the future a key instead of a lock. Even a thief can respect that.”'
    },
    scale: {
      early:'“Weigh your kindness by what it costs you when no one is watching.”',
      mid:'“You promised the harbor something. Keep the scale level even when it grows expensive.”',
      lamps:'“Each guardian asked for an answer, not a victory. You gave them both.”',
      late:'“You balanced freedom against safety and did not let either become a tyrant. That is rare.”'
    },
    key: {
      early:'“A closed door is not always a rejection. Sometimes it is a boundary. You understand the difference.”',
      mid:'“The Archive was sealed with respect for the dark inside it. Doors remember how they were closed.”',
      lamps:'“You knocked on three doors made of grief and fear. They opened because you asked properly.”',
      late:'“You left the Archive open to people who have not arrived yet. That is a door built for the future.”'
    },
    tauk: {
      early:'“I am keeping a margin for this part of your story. Leave room for the people who travel with you.”',
      mid:'“The harbor’s promises are being written into the Archive as we speak. Yours will take the shape of your acts.”',
      lamps:'“Three lights, three promises, one page. I have kept it clean.”',
      late:'“You wrote a chapter others will read long after tonight. I only held the pen steady.”'
    }
  };
  const RELIC_THIRD_ACT_CONTEXT = {
    puzzle:'“You gave the past witnesses instead of chains. That is the Pharaoh’s answer as much as yours.”',
    eye:'“I saw Bram put down his oilskin and Sienna draw a road. Neither act could be bought. That is why they matter.”',
    rod:'“You asked an old watchman to rest. I would never have thought of that. Perhaps that is why I am only a voice and you are the one holding me.”',
    ring:'“You left blank margins for other people to write in. For a thief, that is almost embarrassingly generous.”',
    scale:'“Memory on one side, freedom on the other, and you let the scale settle without forcing it. Well balanced.”',
    key:'“You closed the Book only when it was asked of you. Even a locked door deserves to be opened by consent.”',
    tauk:'“I did not need to keep the margins clear this time. You wrote a chapter worth reading all on your own.”'
  };
  function relicContextLine(id) {
    const lines = RELIC_CONTEXT[id];
    if (!lines) return '';
    const stage = dialogueStage();
    if (stage === 'thirdAct') return RELIC_THIRD_ACT_CONTEXT[id] || lines.late;
    if (stage === 'start' || stage === 'early') return lines.early;
    if (stage === 'mid') return lines.mid;
    if (stage === 'lamps') return lines.lamps;
    return lines.late;
  }
  function showRelicVoice(id) {
    const r = relicById(id);
    if (!r || !state.items[id]) return;
    const chosen = state.relicTalks[id];
    const reply = chosen ? `<p class="dialogue-copy">${esc(r.replies[chosen])}</p>` : `<p class="dialogue-copy">“${esc(r.talking.replace(/^“|”$/g,''))}”</p><p class="consent-note">Ultima chooses how to answer. The alter ego can speak, but it cannot act through him.</p><div class="choice-grid">${[['stand','Stand your ground','“I decide my own path.”'],['counsel','Ask for counsel','“What would you have me consider?”'],['doubt','Admit a doubt','“I am not certain.”']].map(([tone,title,quote])=>`<button class="choice-button" data-relic-reply="${id}" data-tone="${tone}"><b>${title.toUpperCase()}</b>${quote}</button>`).join('')}</div>`;
    const contextLine = relicContextLine(id);
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${r.name.toUpperCase()} • ALTER EGO: ${r.alter.toUpperCase()}</div><h2>A voice only Ultima hears</h2><p class="modal-sub">${esc(r.itemEcho)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="relic-card owned" style="margin-bottom:12px"><div class="relic-glyph">${r.glyph}</div><div><b>${r.alter}</b><small>${esc(r.desc)}</small></div></div>${reply}${contextLine?`<p class="dialogue-copy" style="min-height:0;opacity:.92"><b style="color:#ecd39a">${esc(r.alter)} adds:</b> ${esc(contextLine)}</p>`:''}<div class="duel-actions"><button class="secondary-button" data-relic="${id}">RETURN TO RELICS</button><button class="secondary-button" data-close>CLOSE</button></div>`, 'small');
  }

  const MAP_FRIENDS = ['yugi','tea','mai','serenity','ishizu','rebecca','vivian','darkMagicianGirl'];
  function mapZoneFriends(id) {
    return MAP_FRIENDS.filter(npcId => {
      const n = npcById(npcId); return n && zoneIdAt(n.x, n.y) === id;
    }).map(npcId => npcById(npcId).name);
  }
  function mapZoneQuests(id) {
    return (ZONE_QUESTS || []).filter(q => q.zone === id && sideQuestUnlocked(q) && !sideQuestState(q.id).done).length;
  }
  function showMap() {
    const cards = ZONES.map(z => {
      const friends = mapZoneFriends(z.id), quests = mapZoneQuests(z.id);
      const story = activeStoryEvents().filter(ev => { const s = storySpotFor(ev); return s && zoneIdAt(s.x, s.y) === z.id; }).length;
      return `<article class="travel-card ${activeZoneId===z.id?'active':''}"><div class="travel-head"><b style="color:${z.color}">${z.glyph} ${esc(z.short)}</b>${activeZoneId===z.id?'<span class="tag gold">CURRENT</span>':''}${quests?'<span class="tag danger">'+quests+' !</span>':''}${story?'<span class="tag teal">★ STORY</span>':''}</div><small>${esc(z.desc)}</small><small><b>HANGING OUT:</b> ${friends.length?esc(friends.join(', ')):'Locals and travelers'}</small><button class="${activeZoneId===z.id?'secondary-button':'primary-button'}" data-fast-travel="${z.id}">${activeZoneId===z.id?'RETURN TO CENTER':'ONE-TAP FAST TRAVEL →'}</button></article>`;
    }).join('');
    const houseCard = `<article class="travel-card ${state.house.owned?'active':''}"><div class="travel-head"><b style="color:#8ed3b3">⌂ HARBOR HOUSE INTERIOR</b>${state.house.spouse?`<span class="tag rose">♥ ${esc(spouseName())}</span>`:''}</div><small>${state.house.owned?'Your cottage, upgrades, trophies, rooms, fireplace nights, and married life.':'Purchase the Harbor House with Duel Coins to unlock home life and rooms.'}</small><button class="${state.house.owned?'primary-button':'secondary-button'}" data-open-house>ENTER HARBOR HOUSE</button></article>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">WORLD MAP & FAST-TRAVEL • 7 CONNECTED 3D ZONES • ONE ACTIVE ZONE AT A TIME</div><h2>Starfall Isles Atlas</h2><p class="modal-sub">One-tap fast travel from anywhere outside a duel or cutscene. ! marks available side quests, ★ marks active story chapters, and character lists show who is currently hanging out in each zone.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="map-wrap"><canvas id="bigmap" width="760" height="420"></canvas></div><div class="legend"><span><i style="background:#fff1b8"></i>Ultima</span><span><i style="background:#f0a68b"></i>Duelists</span><span><i style="background:#eac779"></i>Star Chips</span><span><i style="background:#e6a0ad"></i>Date spots</span><span><i style="background:#7dcbb0"></i>Shared house</span><span><i style="background:#e0666e"></i>! Side quest</span><span><i style="background:#6fe6ff"></i>★ Story</span></div><h3 class="journal-section-title">FAST-TRAVEL ROUTES • 7 ZONES + HARBOR HOUSE</h3><div class="travel-grid">${cards}${houseCard}</div><div class="modal-footer"><span class="footer-note">CURRENT WEATHER ${esc(window.StarfallWorldData?.weather||'Sunny Day')} • STAR CHIPS ${state.chips} • DUEL COINS ${state.money}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
    drawBigMap();
  }
  function drawBigMap() {
    const c = $('#bigmap'); if (!c) return;
    const x = c.getContext('2d'), W = c.width, H = c.height;
    const sx = v => v / WORLD_W * W, sy = v => v / WORLD_H * H;
    const water = x.createLinearGradient(0,0,W,H); water.addColorStop(0,'#1c4d5b'); water.addColorStop(1,'#122f3d');
    x.fillStyle = water; x.fillRect(0,0,W,H);
    x.strokeStyle = 'rgba(180,225,210,.13)'; x.lineWidth = 1;
    for (let i=0;i<10;i++){ x.beginPath(); x.ellipse(80+i*75, 50+(i*53%360), 40, 8, -.2, 0, TAU); x.stroke(); }
    x.fillStyle = '#c8b47e'; x.beginPath(); x.ellipse(sx(1100),sy(750),sx(1010),sy(655),0,0,TAU); x.fill();
    const land = x.createLinearGradient(0,sy(150),0,sy(1300)); land.addColorStop(0,'#69865a'); land.addColorStop(1,'#385c4c');
    x.fillStyle = land; x.beginPath(); x.ellipse(sx(1100),sy(750),sx(985),sy(632),0,0,TAU); x.fill();
    x.fillStyle = '#5b7a51'; for (let i=0;i<24;i++){ x.beginPath(); x.ellipse(sx(300+(i*197%1600)), sy(250+(i*131%1000)), 28, 14, i*.3, 0, TAU); x.fill(); }
    // trails
    const lines = [[[900,1040],[700,980],[620,950]],[[900,1040],[1040,1040],[1180,1020]],[[900,1040],[900,760],[760,600]],[[900,1040],[1230,690],[1460,430]],[[900,1040],[900,1140],[600,1120]],[[900,1040],[1140,1100],[1330,1210],[1360,1240]],[[900,1040],[700,800],[360,470]],[[900,1040],[1220,1060],[1820,980]],[[1500,430],[1700,470],[1840,520]]];
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const w of [[12,'rgba(35,43,34,.32)'],[8,'#b3a071'],[5,'#cfbb8a']]) { x.strokeStyle = w[1]; x.lineWidth = w[0]; for (const pts of lines){ x.beginPath(); pts.forEach(([px,py],i)=> i?x.lineTo(sx(px),sy(py)):x.moveTo(sx(px),sy(py))); x.stroke(); } }
    // zone icons / buildings
    drawBigBuilding(x, sx(620), sy(950), 'SHOP', '#dfc56f');
    drawBigBuilding(x, sx(1180), sy(1020), 'HOME', '#8ed3b3');
    drawBigBuilding(x, sx(1390), sy(1275), 'CIRCUIT', '#eac779');
    drawBigBuilding(x, sx(1500), sy(400), 'SHRINE', '#b5a2e8');
    drawBigBuilding(x, sx(1840), sy(520), 'ESTATE', '#c18ea9');
    drawBigBuilding(x, sx(360), sy(470), 'DOCKS', '#8c95b5');
    drawBigBuilding(x, sx(1820), sy(980), 'RUINS', '#c58d9f');
    for (const s of DATE_SPOTS){ x.fillStyle = '#e6a0ad'; x.beginPath(); x.arc(sx(s.x),sy(s.y),4,0,TAU); x.fill(); }
    for (let i=0;i<CHIPS.length;i++){ if(state.chipsFound.includes(i)) continue; x.fillStyle = '#edc976'; x.beginPath(); x.arc(sx(CHIPS[i].x),sy(CHIPS[i].y),3,0,TAU); x.fill(); }
    for (const n of npcs){ if(n.shadowTier){ x.fillStyle = '#a99bc9'; } else if(n.partner){ x.fillStyle = '#e6a0ad'; } else x.fillStyle = '#f0a68b'; x.beginPath(); x.arc(sx(n.x),sy(n.y), n.id==='yugi'?4.5:3.5, 0, TAU); x.fill(); if(n.id==='yugi'){ x.strokeStyle='#fff'; x.lineWidth=1; x.stroke(); } }
    x.fillStyle = '#fff5cf'; x.beginPath(); x.arc(sx(state.x),sy(state.y),5,0,TAU); x.fill(); x.strokeStyle='#162426'; x.lineWidth=2; x.stroke();
    // 7 zone markers, active story stars, and side-quest ! icons.
    for (const z of ZONES) {
      x.globalAlpha = .55; x.strokeStyle = z.color; x.lineWidth = 2;
      x.beginPath(); x.arc(sx(z.x), sy(z.y), 22, 0, TAU); x.stroke(); x.globalAlpha = 1;
      x.fillStyle = z.color; x.font = '700 8px "Barlow Condensed",sans-serif'; x.textAlign = 'center';
      x.fillText(z.short, sx(z.x), sy(z.y) - 28); x.textAlign = 'start';
      if (activeZoneId === z.id) { x.strokeStyle = '#fff6d8'; x.lineWidth = 2; x.beginPath(); x.arc(sx(z.x), sy(z.y), 26, 0, TAU); x.stroke(); }
    }
    for (const ev of activeStoryEvents()) {
      const s = storySpotFor(ev); if (!s) continue;
      x.fillStyle = '#6fe6ff'; x.font = '800 14px "Barlow Condensed",sans-serif'; x.textAlign = 'center';
      x.fillText('★', sx(s.x), sy(s.y) + 5); x.textAlign = 'start';
    }
    for (const q of (ZONE_QUESTS || [])) {
      if (sideQuestState(q.id).done) continue;
      const z = ZONE_BY_ID[q.zone]; if (!z) continue;
      x.fillStyle = '#e0666e'; x.font = '800 15px "Barlow Condensed",sans-serif'; x.textAlign = 'center';
      x.fillText('!', sx(z.x) + 28, sy(z.y) - 18); x.textAlign = 'start';
    }
    x.fillStyle='rgba(10,20,22,.72)'; x.font='700 10px Barlow Condensed, sans-serif'; x.fillText('STARFALL ISLES • 7 ZONES', 16, 24);
  }
  function drawBigBuilding(x, px, py, label, color) {
    x.fillStyle = 'rgba(7,16,18,.42)'; x.beginPath(); x.ellipse(px,py+8,37,13,0,0,TAU); x.fill();
    x.fillStyle = color; x.beginPath(); x.roundRect(px-22, py-20, 44, 34, 6); x.fill();
    x.fillStyle = 'rgba(14,25,27,.72)'; x.beginPath(); x.moveTo(px-27,py-19); x.lineTo(px,py-39); x.lineTo(px+27,py-19); x.closePath(); x.fill();
    x.fillStyle = '#ecdfc2'; x.font = '700 9px Barlow Condensed, sans-serif'; x.textAlign='center'; x.fillText(label, px, py+27); x.textAlign='start';
  }

  function showSettings() {
    const options = Object.entries(DIFFICULTIES).map(([id,d]) => `<button class="choice-button ${state.difficulty===id?'good':''}" data-difficulty-set="${id}"><b>${d.name.toUpperCase()} DIFFICULTY${state.difficulty===id?' • ACTIVE':''}</b>${esc(d.desc)}</button>`).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SYSTEM • SAVE & DIFFICULTY</div><h2>Settings</h2><p class="modal-sub">Difficulty can be changed outside of duels. The save lives in this browser and records all permanent choices.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="choice-grid">${options}</div><p class="consent-note">Major story choices and permanent dialogue choices cannot be undone once confirmed. Your save stores the world state, relationships, home, relics, and tournament record.</p><div class="duel-actions"><button class="secondary-button" data-close>CLOSE</button><button class="primary-button" data-reset-journey>RESET / START NEW JOURNEY</button><button class="danger-button" data-reset-save>ERASE SAVE & RESTART</button></div>`, 'small');
  }

  function showShop() {
    const hideGiftCost = state.house.upgrades.includes('garden');
    const cards = SHOP_CARDS.map(({id, price}) => {
      const c = cardPool[id], owned = state.cards.includes(id) || state.ownedShop[id];
      return `<article class="shop-card"><div class="shop-art">${c.icon}</div><div class="shop-info"><b>${esc(c.name)}</b><small>${c.rarity} • ${c.type.toUpperCase()}${c.atk?` • ${c.atk} ATK`:''} • ${c.cost} energy<br>${esc(c.desc)}</small></div><button class="buy-button" data-buy-card="${id}" data-price="${price}" ${owned?'disabled':''}>${owned?'OWNED':`◈ ${price} BUY`}</button></article>`;
    }).join('');
    const gifts = Object.entries(GIFTS).map(([id,g]) => {
      const price = Math.round(g.price * (hideGiftCost ? .85 : 1));
      const count = state.inventory.gifts[id] || 0;
      return `<article class="shop-item"><span>${g.glyph}</span><div><b>${g.name}${count?` ×${count}`:''}</b><small>${esc(g.desc)}${hideGiftCost?' <i>Garden discount applied.</i>':''}</small></div><button class="buy-button" data-buy-gift="${id}" data-price="${price}">◈ ${price} BUY</button></article>`;
    }).join('');
    const ringOwned = state.inventory.ring > 0;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">IVY’S CARD SHOP • DUEL COINS ACCEPTED • STAR CHIPS ARE TOURNAMENT-ONLY</div><h2>The Duelist’s Cabinet</h2><p class="modal-sub">Coins come from duels, tournaments, and Shadow Game victories. Spend them on cards, gifts, a wedding ring, or your shared home.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml(['Ivy', 'Ultima'], 'Ivy', [['Ivy', NPC_DIALOGUE.ivy.hello], ['Ultima', '']], NPC_DIALOGUE.ivy.hello)}
      <p class="dialogue-copy">${esc(NPC_DIALOGUE.ivy.hello)}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter('ivy'))}</p>
      ${state.deckSealed?`<p class="consent-note">The Hooded Rare Hunter sealed your advanced decks. Pay 200 duel coins to recover them now, or defeat the Hunter in a Shadow Game.</p><div class="duel-actions" style="margin:0 0 12px"><button class="primary-button" data-recover-deck>RECOVER DECK • ◈ 200</button></div>`:''}
      <div class="shop-grid">${cards}</div>
      <div class="shop-section"><h3>GIFTS & PROMISES</h3><div class="shop-item-grid">${gifts}<article class="shop-item"><span>◈</span><div><b>Wedding Ring${ringOwned?' ×1':''}</b><small>A ring for a proposal. Required before any of the three partners can accept a promise of marriage. Consumed when the proposal is accepted.</small></div><button class="buy-button" data-buy-ring data-price="${RING_PRICE}" ${ringOwned?'disabled':''}>${ringOwned?'OWNED':`◈ ${RING_PRICE} BUY`}</button></article></div></div>
      <div class="modal-footer"><span class="footer-note">DUEL COINS ${state.money} • STAR CHIPS ${state.chips} (TOURNAMENT ENTRY ONLY)</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  // ---------------------------------------------------------------------------
  // Dialogue choices, NPCs, relic conflict, house, and Shadow Game consent
  // ---------------------------------------------------------------------------
  const dialogueRewardText = {
    good:'+2 Reputation • Starlight Charm gift',
    neutral:'+65 duel coins',
    bad:'+110 duel coins • Sealed Apocrypha card • −3 Reputation'
  };
  function dialogueChoiceBlock(npc) {
    const chosen = state.dialogueChoices[npc.id];
    if (chosen) return `<p class="consent-note"><b>Permanent response recorded:</b> ${chosen.toUpperCase()} — ${dialogueRewardText[chosen]}.</p>`;
    return `<h3 style="margin-top:14px">Choose Ultima’s reply <span class="permanent-badge">MAJOR • PERMANENT</span></h3><div class="choice-grid">
      <button class="choice-button good" data-dialogue-npc="${npc.id}" data-tone="good"><b>GOOD • HELP WITHOUT A PRICE</b>Offer honest support. Reward: ${dialogueRewardText.good}.<small>Other characters hear that Ultima can be trusted.</small></button>
      <button class="choice-button neutral" data-dialogue-npc="${npc.id}" data-tone="neutral"><b>PRAGMATIC • KEEP IT FAIR</b>Agree to help for a clear, fair fee. Reward: ${dialogueRewardText.neutral}.<small>No reputation change; the exchange is transactional.</small></button>
      <button class="choice-button bad" data-dialogue-npc="${npc.id}" data-tone="bad"><b>BAD • EXPLOIT THE MOMENT</b>Take advantage of their need. Reward: ${dialogueRewardText.bad}.<small>This card cannot be bought. The harbor will remember.</small></button>
    </div>`;
  }
  function relicActionFor(npc) {
    for (const [itemId, holderId] of Object.entries(RELIC_CLAIMANTS)) {
      if (holderId === npc.id && state.itemsEarned[itemId]) {
        const item = relicById(itemId);
        return {id:itemId, owned:!!state.items[itemId], label:state.items[itemId] ? `DEFEND ${item.name.toUpperCase()} • RELIC DUEL` : `RECLAIM ${item.name.toUpperCase()} • RELIC DUEL`};
      }
    }
    return null;
  }
  function relicActionsHtml(npc) {
    const a = relicActionFor(npc);
    if (!a) return '';
    const item = relicById(a.id);
    return `<div class="consent-note">${npc.name} has not forgotten the ${item.name}. A relic duel is available: win to defend or reclaim it; lose and the item returns to ${npc.name}, where you can challenge for it again.</div><div class="duel-actions"><button class="secondary-button" data-relic-duel="${a.id}">${a.label}</button></div>`;
  }

  function openNpc(npc, note='') {
    if (!npc) return;
    if (npc.partner) return openRelationship(npc.partner, note);
    if (npc.id === 'yugi') return openYugi(note);
    if (npc.id === 'pegasus') return openPegasus(note);
    if (npc.id === 'steward') return showTournamentHub(note);
    if (npc.shadowTier) return openShadowConsent(npc);
    return openGenericNpc(npc, note);
  }
  function openGenericNpc(npc, note='') {
    const relicActions = relicActionsHtml(npc);
    const shopButton = npc.shop ? `<div class="duel-actions"><button class="primary-button" data-open-shop>OPEN IVY’S SHOP • CARDS, GIFTS, RINGS</button></div>` : '';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${esc(npc.title.toUpperCase())}</div><h2>${esc(npc.name)}</h2><p class="modal-sub">${npc.id==='ivy' ? 'Ivy runs the card shop and still finds time to duel anyone brave enough to ask. All shop purchases use duel coins; Star Chips are tournament-only.' : 'A world duelist on Starfall Isles. Ultima can talk, duel, or answer with a permanent moral choice.'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([npc.name, 'Ultima'], npc.name, [[npc.name, NPC_DIALOGUE[npc.id]?.hello || ''], ['Ultima', note || '']], note || NPC_DIALOGUE[npc.id]?.hello || '')}
      ${heroineById(npc.id) ? `<div class="duel-actions"><button class="secondary-button" data-heroine-open="${npc.id}">TALK ABOUT TRUST & HER PERSONAL QUEST • AFFINITY ${state.heroineBonds[npc.id].affinity}/100</button>${state.house.spouse === npc.id ? '<span class="tag rose">YOUR SPOUSE • LIVES AT THE HARBOR HOUSE</span>' : ''}</div>` : ''}
      <div class="npc-layout"><div class="portrait"><span>${npc.art}</span><small>${esc(npc.name.toUpperCase())}</small></div><div>
        ${note?`<p class="consent-note">${esc(note)}</p>`:''}
        ${NPC_DIALOGUE[npc.id]?.hello?`<p class="dialogue-copy">${esc(NPC_DIALOGUE[npc.id].hello)}</p>`:''}
        ${ZONE_DIALOGUE[npc.id]?.[activeZoneId]?`<p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(ZONE_DIALOGUE[npc.id][activeZoneId])}</p>`:''}
        ${npcBanter(npc.id)?`<p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter(npc.id))}</p>`:''}
        <div class="awareness">${esc(npcAwareness(npc))}</div>
        <div class="passive-line"><b>PASSIVE</b><span><strong style="color:#e8dfc9">${esc(npc.passive.name)}</strong> — ${esc(npc.passive.desc)}</span></div>
        ${npc.lock?`<p class="modal-sub"><span class="tag gold">DECK TRIAL</span> This duel requires Ultima’s ${DECKS[npc.lock].name}.</p>`:''}
      </div></div>
      ${shopButton}
      ${storyCtaHtml(npc.id)}
      ${relicActions}
      <div class="duel-actions"><button class="secondary-button" data-duel="${npc.id}">${state.won[npc.id]?'REMATCH ':'CHALLENGE '}${esc(npc.name.toUpperCase())} • ◈ ${npc.rewardMoney}</button>${npc.id==='kaiba'?`<button class="primary-button" data-tag-practice>⚔ SKY-TOWER 2V2 TAG PRACTICE</button>`:''}</div>
      ${dialogueChoiceBlock(npc)}
      <div class="modal-footer"><span class="footer-note">${state.won[npc.id]?'DEFEATED • REMATCHES PAY REDUCED COINS':'NOT YET DEFEATED'} • WINS ${state.duelCount}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function resolveDialogueChoice(npcId, tone) {
    const npc = npcById(npcId);
    if (!npc || state.dialogueChoices[npcId] || !dialogueRewardText[tone]) return;
    state.dialogueChoices[npcId] = tone;
    state.majorChoices[npc.name] = tone;
    let outcome = '';
    if (tone === 'good') {
      state.reputation += 2; state.morality += 1;
      state.inventory.gifts.charm = (state.inventory.gifts.charm || 0) + 1;
      outcome = NPC_DIALOGUE[npcId]?.good || 'Ultima chooses generosity. The harbor notices the kindness, and ${npc.name} presses a Starlight Charm into his hand.';
    } else if (tone === 'neutral') {
      state.money += 65;
      outcome = NPC_DIALOGUE[npcId]?.neutral || 'Ultima keeps the arrangement clear and fair. ${npc.name} pays 65 duel coins, and the exchange ends without resentment.';
    } else {
      state.reputation -= 3; state.morality -= 1; state.money += 110;
      if (!state.cards.includes(38)) state.cards.push(38);
      outcome = NPC_DIALOGUE[npcId]?.bad || 'Ultima takes advantage of the moment: 110 duel coins and a forbidden copy of Sealed Apocrypha. ${npc.name} will not forget the sharp edge in his voice.';
    }
    save(); updateHud();
    openGenericNpc(npc, outcome.replace(/\$\{npc\.name\}/g, npc.name));
  }

  function openYugi(note='') {
    if (!state.story.yugi) {
      openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR • YUGI’S REQUEST • ORIGINAL-STORY ARC</div><h2>A Friend in Need</h2><p class="modal-sub">Yugi Muto is waiting by the harbor square. Overhead, gulls circle a dark tower on the far shore.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
        ${portraitHtml(['Yugi Muto', 'Ultima'], 'Yugi Muto', [['Yugi Muto', 'I can’t do this alone. Will you help me bring him home?'], ['Ultima', note || '']])}
        <div class="npc-layout"><div class="portrait"><span>♟</span><small>YUGI MUTO</small></div><div><p>Yugi turns the Millennium Puzzle over in his hands. “Ultima... my grandfather is gone. Pegasus took him from the game shop.” His voice is steady, but his fingers tighten around the chain. “I can’t do this alone. I know what you carry in your deck. Will you help me bring him home?”</p><p>“Slow down,” Ultima says. “Start with the shop. What did Pegasus leave behind?”</p><p>“Nothing. That’s what scares me.” Yugi draws a breath. “Grandpa was closing up. I went to bring him dinner, and the lights were on, the cards were on the counter, and he was just... gone. No note. No struggle. Nothing but a sealed invitation with the old estate’s rose on it.”</p><p>A quieter voice murmurs from the Puzzle—older than the boy, softer than the gold. “He is asking as a friend, not as a king. Answer him as one.”</p><p>Yugi blinks at Ultima’s expression. “You heard him too, didn’t you? The Pharaoh says you can, sometimes. I believe him.” He tries to smile and almost manages it. “So. What do you say?”</p><div class="awareness">This is the beginning of the original-arc story, told with Ultima at Yugi’s side as a friend and independent duelist. Your reply here is a <b>permanent major choice</b>.</div></div></div>
        <h3>Ultima’s answer <span class="permanent-badge">MAJOR • PERMANENT</span></h3><div class="choice-grid">
          <button class="choice-button good" data-yugi-choice="good"><b>GOOD • “I’M WITH YOU. NO PRICE.”</b>Stand beside Yugi without asking for anything. Reward: +2 Reputation, Starlight Charm, the Millennium Puzzle, and Yugi’s trust.<small>The story remembers that Ultima chose friendship first.</small></button>
          <button class="choice-button neutral" data-yugi-choice="neutral"><b>PRAGMATIC • “I’LL HELP — SHARE THE COSTS.”</b>Agree, with expenses covered. Reward: +50 duel coins and the Millennium Puzzle.<small>The mission moves forward, though the bond starts on practical ground.</small></button>
          <button class="choice-button bad" data-yugi-choice="bad"><b>BAD • “WHAT’S IN IT FOR ME?”</b>Make Yugi pay before helping. Reward: +80 duel coins, Sealed Apocrypha, −3 Reputation, and the Millennium Puzzle.<small>Yugi still gets help, but the harbor hears how Ultima drove the bargain.</small></button>
        </div>`, 'wide');
      return;
    }
    const ceremonialReady = relicCount() === 7 && !state.story.ceremonialDone && !!state.story.sevenRelics;
    const relicActions = relicActionsHtml(npcById('yugi'));
    openModal(`<div class="modal-head"><div><div class="modal-kicker">YUGI MUTO • FRIEND • ORIGINAL-STORY ARC</div><h2>${state.story.ceremonialDone?'The bond endures':'Stand with Yugi'}</h2><p class="modal-sub">${state.story.ceremonialDone?'The Ceremonial Duel is complete. Yugi still leaves the challenge open whenever Ultima wants a rematch.':'Yugi smiles. “You stayed. Whatever happens next, we face it together.”'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml(['Yugi Muto', 'Ultima'], 'Yugi Muto', [['Yugi Muto', NPC_DIALOGUE.yugi.hello], ['Ultima', note || '']], note || NPC_DIALOGUE.yugi.hello)}
      <div class="npc-layout"><div class="portrait"><span>♟</span><small>YUGI MUTO</small></div><div>${note?`<p class="consent-note">${esc(note)}</p>`:''}<p class="dialogue-copy">${esc(NPC_DIALOGUE.yugi.hello)}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter('yugi'))}</p><div class="awareness">${esc(npcAwareness(npcById('yugi')))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>Heart of the Cards</strong> — draws 1 extra card at duel start.</span></div><p class="modal-sub">${state.won.pegasus?'Grandpa is home safe. “He asks about you, you know. He says any friend of mine is welcome at the game shop.”':'Pegasus’s estate remains closed until the Millennium Items answer you. The current puzzle may require tournaments, Shadow Games, and friends across the island.'}</p></div></div>
       <div class="tactical-encouragement"><b>YUGI’S TACTICAL ENCOURAGEMENT</b><span>${!state.story.grandfatherRescued ? '“For the early rounds, protect your Life Points and read the field before you commit. We can save Grandpa without taking a Shadow Game lightly.”' : !state.story.ceremonialDone ? '“Keep your deck’s field spell in mind, and don’t spend every resource in one turn. I’ll be right here after the duel.”' : '“Watch the hunters’ patterns, trust the plan we made, and remember you can still change the field one careful play at a time.”'}</span></div>
       ${storyCtaHtml('yugi')}
      ${relicActions}
      <div class="duel-actions"><button class="secondary-button" data-duel="yugi">${state.won.yugi?'REMATCH YUGI':'FRIENDLY DUEL WITH YUGI'} • ◈ ${npcById('yugi').rewardMoney}</button>${ceremonialReady?`<button class="primary-button" data-ceremonial-duel>THE CEREMONIAL DUEL • ALL 7 RELICS</button>`:''}${state.story.ceremonialDone?`<span class="tag teal">CEREMONIAL DUEL COMPLETE</span>`:`<span class="tag gold">RELICS ${relicCount()}/7 FOR FINALE${relicCount()===7 && !state.story.sevenRelics ? ' • LAY THEM OUT IN “SEVEN RELICS, ONE TABLE” FIRST' : ''}</span>`}</div>
      <div class="modal-footer"><span class="footer-note">COMPLETED CHAPTERS ${campaignProgress()}/${campaign.length} • GOLDEN PUZZLE ${state.items.puzzle?'HELD':'MISSING'}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function resolveYugiChoice(tone) {
    if (state.story.yugi || !['good','neutral','bad'].includes(tone)) return;
    state.story.yugi = true;
    state.majorChoices['Yugi’s Plea'] = tone;
    let note;
    if (tone === 'good') {
      state.reputation += 2; state.morality += 1;
      state.inventory.gifts.charm = (state.inventory.gifts.charm || 0) + 1;
      note = 'Ultima clasps Yugi’s shoulder. “I’m with you. No price.” Yugi lets out a breath he has been holding since the shop. “Thank you. I mean it—thank you.” He presses the Millennium Puzzle into Ultima’s hands. “Carry him with me while we search. And take this charm. Grandpa always said you should never leave for a hard road empty-handed.” The Pharaoh’s voice warms the gold: “Then let the road begin.”';
    } else if (tone === 'neutral') {
      state.money += 50;
      note = 'Ultima agrees to help and asks that shared costs be covered. Yugi nods, a little disappointed but practical. “Fair enough. Costs are real.” He counts out 50 duel coins and hands over the Millennium Puzzle. “We’ll split what comes next too. Just... let’s bring him home.” The bond is grounded in clear terms, and trust will have to grow from there.';
    } else {
      state.money += 80; state.reputation -= 3; state.morality -= 1;
      if (!state.cards.includes(38)) state.cards.push(38);
      note = 'Ultima names his price. Yugi’s face falls, then hardens with determination. “Fine. Eighty coins. Take them.” He pays and hands over the Millennium Puzzle. “I still need your help. That hasn’t changed.” The harbor hears about the bargain, and a forbidden copy of Sealed Apocrypha appears in Ultima’s collection. The Pharaoh says nothing, which is worse than a rebuke.';
    }
    acquireItem('puzzle', true);
    save(); updateHud();
    openYugi(note);
  }

  function openPegasus(note='') {
    const ready = relicCount() >= 3;
    const relicActions = relicActionsHtml(npcById('pegasus'));
    const defeated = !!state.won.pegasus;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">THE OLD ESTATE • PEGASUS CRAWFORD • ${relicCount()} RELICS ANSWER</div><h2>${defeated ? 'Pegasus’s Game' : ready ? 'The Estate Opens' : 'A Gilded Gate'}</h2><p class="modal-sub">${defeated ? 'Pegasus keeps a careful eye on the Millennium Eye he lost to Ultima, but he honors the rescue of Yugi’s grandfather.' : ready ? 'The gates open for Ultima. Pegasus waits at the far end of a rose-lined table, two decks and a promise on the line.' : 'The estate gate remains sealed. It needs three Millennium Items to open for the rescue duel. A friendly spar is still possible if Ultima wants to test himself.'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml(['Pegasus Crawford', 'Ultima'], 'Pegasus Crawford', [['Pegasus Crawford', NPC_DIALOGUE.pegasus.hello], ['Ultima', note || '']], note || NPC_DIALOGUE.pegasus.hello)}
      <div class="npc-layout"><div class="portrait"><span>◉</span><small>PEGASUS</small></div><div>${note?`<p class="consent-note">${esc(note)}</p>`:''}<p class="dialogue-copy">${esc(NPC_DIALOGUE.pegasus.hello)}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(defeated ? '“I still think about that last turn,” Pegasus says, turning his cup slowly. “You played the person across the table, not just the cards. It was rude of you to be so good at it.”' : ready ? '“He is comfortable, I promise you,” Pegasus says quietly. “But I will not release him until we play the game. That is the rule I set, and I intend to honor it—even now.”' : '“The gate is not being cruel, Ultima. It simply answers three relics or nothing. Bring me a story with three lights in it.”')}</p><div class="awareness">${esc(npcAwareness(npcById('pegasus')))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>Toon Eye</strong> — draws 1 extra card at duel start.</span></div><p class="modal-sub">${defeated ? 'Grandpa is safe. Returning here after the rescue is a rematch and a chance to defend the Millennium Eye if Pegasus challenges for it.' : 'Defeat Pegasus with three Millennium Items to rescue Yugi’s grandfather and claim the Millennium Eye. Win or lose, every dialogue option with Pegasus is available below.'}</p></div></div>
      ${storyCtaHtml('pegasus')}
      ${relicActions}
      <div class="duel-actions">${defeated?`<button class="secondary-button" data-duel="pegasus">REMATCH PEGASUS • ◈ ${npcById('pegasus').rewardMoney}</button>`:`<button class="primary-button" data-duel="pegasus" data-friendly="${ready?'':'true'}">${ready?'FACE PEGASUS • RESCUE GRANDPA':'FRIENDLY SPAR WITH PEGASUS'}</button>`}</div>
      ${dialogueChoiceBlock(npcById('pegasus'))}
      <div class="modal-footer"><span class="footer-note">${ready?'THREE ITEMS RESPOND • RESCUE DUEL AVAILABLE':'NEED 3 MILLENNIUM ITEMS TO OPEN THE RESCUE DUEL'}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }

  function openShadowConsent(npc) {
    const special = npc.shadowTier === 'special';
    const stakes = special
      ? `If Ultima loses: ${Math.round(20*diff().penalty)}% of his duel coins are taken and one owned Millennium Item is carried off by Arcana (if he owns one). The item can be reclaimed by defeating Arcana later. If Ultima wins: duel coins, ${npc.rewardCard!==undefined?cardPool[npc.rewardCard].name:'a rare card'}, the Millennium Ring on the first victory, and any stolen item is recovered.`
      : `If Ultima loses: his advanced Gravekeeper and Toon decks are sealed, leaving only the Reserve Deck until he pays 200 coins to Ivy or wins this Shadow Game. If Ultima wins: duel coins, ${npc.rewardCard!==undefined?cardPool[npc.rewardCard].name:'a rare card'}, the Millennium Rod on the first victory, and any sealed deck is restored.`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SHADOW GAME • ${npc.name.toUpperCase()} • ${special?'HIGH STAKES':'DECK STAKES'}</div><h2>${special?'Arcana’s Shadow Game':'The Hooded Hunter’s Shadow Game'}</h2><p class="modal-sub">A Rare Hunter must always duel in a Shadow Game. The rules and penalties are shown before Ultima chooses. There is no shame in declining; the Hunter will wait.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([npc.name, 'Ultima'], npc.name, [[npc.name, NPC_DIALOGUE[npc.id]?.hello || ''], ['Ultima', '']], NPC_DIALOGUE[npc.id]?.hello || '')}
      <div class="npc-layout"><div class="portrait"><span>${npc.art}</span><small>${esc(npc.name.toUpperCase())}</small></div><div><p class="dialogue-copy">${esc(NPC_DIALOGUE[npc.id]?.hello || '')}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter(npc.id))}</p><div class="awareness">${esc(npcAwareness(npc))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>${esc(npc.passive.name)}</strong> — ${esc(npc.passive.desc)}</span></div><p class="modal-sub">${special?'Arcana smiles without warmth. “The best prizes carry the sharpest edge. Will you risk what you have built?”':'The Hunter taps a sealed deck case. “One match. Your deck against mine. The shadow keeps what it wins.”'}</p></div></div>
      <div class="duel-stakes"><b>Stakes disclosed:</b> ${esc(stakes)}</div>
      ${special && relicActionFor(npc) ? `<div class="consent-note">The Millennium Ring is separate from this Shadow Game. After you hold it, Arcana may also challenge for it in a relic duel. Any item Arcana steals in a Shadow Game can be recovered by beating Arcana.</div>` : ''}
      ${npc.id==='hunter' && relicActionFor(npc) ? `<div class="consent-note">The Millennium Rod is separate from this Shadow Game. The Hooded Hunter can later challenge for it in a relic duel, and Ultima can challenge back if he loses it.</div>` : ''}
      ${relicActionFor(npc) ? `<div class="duel-actions"><button class="secondary-button" data-relic-duel="${relicActionFor(npc).id}">${relicActionFor(npc).owned?'DEFEND':'RECLAIM'} ${relicById(relicActionFor(npc).id).name.toUpperCase()} • RELIC DUEL</button></div>` : ''}
      <div class="duel-actions"><button class="secondary-button" data-close>DECLINE • NOT READY</button><button class="primary-button" data-shadow-accept="${npc.id}">I ACCEPT THE SHADOW GAME</button></div>`, 'wide');
  }

  const RELIC_DUEL_LINES = {
    eye: {
      defend: '“You carry my Eye and call yourself its keeper,” Pegasus says, setting his cup down with a soft click. “Very well. Show me the eye still sees what matters.”',
      reclaim: '“The Eye remembers its old owner,” Pegasus says, almost gently. “But it chose you once. Come and remind it why.”'
    },
    rod: {
      defend: 'The Hunter’s grin is all shadow under the hood. “That Rod was mine before it was yours. I’ll take it back the old way—one duel, stakes clear.”',
      reclaim: '“You lost the Rod, and the Rod lost you,” the Hunter says, rolling his shoulders. “Win it back, or stop pretending you can carry it.”'
    },
    ring: {
      defend: 'Arcana turns the light through long fingers. “The Ring is such a fickle thing. Let’s see whether it stays where you’ve put it.”',
      reclaim: 'Arcana spreads empty hands with theatrical sorrow. “You left my Ring in the cold. I’m simply offering it a warmer hand—if you can beat mine.”'
    }
  };
  function openRelicDuelConsent(itemId) {
    const item = relicById(itemId), holderId = RELIC_CLAIMANTS[itemId], holder = npcById(holderId);
    if (!item || !holder || !state.itemsEarned[itemId]) return;
    const owned = !!state.items[itemId];
    const lines = RELIC_DUEL_LINES[itemId] || {};
    const holderLine = owned ? lines.defend : lines.reclaim;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">RELIC DUEL • ${item.name.toUpperCase()} • ${owned?'DEFEND':'RECLAIM'}</div><h2>${holder.name} wants the ${item.name} back</h2><p class="modal-sub">${owned ? `${holder.name} has not given up on the ${item.name}. This duel is consent-based: Ultima may defend it or walk away. Losing returns the relic to ${holder.name}, but it can be reclaimed later.` : `${holder.name} is holding the ${item.name}. Win this duel to reclaim it; losing costs nothing beyond pride and duel time.`}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([holder.name, 'Ultima'], holder.name, [[holder.name, RELIC_DUEL_LINES[itemId]?.[owned ? 'defend' : 'reclaim'] || NPC_DIALOGUE[holder.id]?.hello || '']], RELIC_DUEL_LINES[itemId]?.[owned ? 'defend' : 'reclaim'] || '')}
      <div class="npc-layout"><div class="portrait"><span>${holder.art}</span><small>${esc(holder.name.toUpperCase())}</small></div><div><p class="dialogue-copy">${esc(holderLine || NPC_DIALOGUE[holder.id]?.hello || '')}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter(holder.id))}</p><div class="awareness">${esc(npcAwareness(holder))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>${esc(holder.passive.name)}</strong> — ${esc(holder.passive.desc)}</span></div></div></div>
      <div class="duel-stakes"><b>Relic stakes:</b> ${owned?`If Ultima loses, ${item.name} returns to ${holder.name} and becomes the active recovery objective. Win to keep it.`:`If Ultima wins, ${item.name} returns to Ultima’s bond and the recovery objective clears. If he loses, the item stays with ${holder.name} and can be challenged for again.`}</div>
      <div class="duel-actions"><button class="secondary-button" data-close>WALK AWAY</button><button class="primary-button" data-confirm-relic-duel="${itemId}">${owned?'DEFEND THE RELIC':'CHALLENGE FOR THE RELIC'}</button></div>`, 'wide');
  }

  function openCeremonialPrompt() {
    if (!(relicCount() === 7 && !state.story.ceremonialDone && state.story.sevenRelics)) return;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR • CEREMONIAL DUEL • FINALE OF THE ORIGINAL ARC</div><h2>Seven Lights, One Table</h2><p class="modal-sub">All seven Millennium Items rest on the cloth between Ultima and Yugi. No Shadow Game, no wager, no crown—only the friend who began this road asking for one honest duel.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="story-beat"><div class="story-speaker"><span class="story-glyph">♟</span><div><small>YUGI MUTO</small><b>The last turn before the next story</b></div></div>
        <div class="dialogue-copy story-text">
          <p>Yugi shuffles slowly, the way he does when he wants every card to feel welcome. Around the harbor square the lamps have been lit one by one, and the whole circle has gathered: Joey trying to look calm, Tea with her hands clasped, Tristan standing guard over the relic cloth, Mai pretending she isn’t holding her breath.</p>
          <p>“When Grandpa was taken, I thought the only way forward was to win alone,” Yugi says. “Then you stayed. You carried the Puzzle when I couldn’t, and you never once asked the Pharaoh for a shortcut. So this duel isn’t a test of whether you deserve the relics. It’s a thank-you.”</p>
          <p>The gold of the Puzzle warms with another voice, gentle and ancient. “He has practiced that speech for three days. He is nervous. Play well, both of you—and remember that the cards are listening to who you are.”</p>
          <p>Yugi grins. “You heard him. Ready, Ultima?”</p>
        </div>
        <div class="story-exchanges"><div class="story-exchanges-label">SCENE DIALOGUE</div>
          <div class="story-exchange"><b>Joey Wheeler</b><span>“I’m not crying. There’s salt in the air. We’re by the harbor, it’s allowed!”</span></div>
          <div class="story-exchange"><b>Téa Gardner</b><span>“Whatever happens, you both already won the part that matters.”</span></div>
          <div class="story-exchange"><b>The Nameless Pharaoh</b><span>“Let the last light on the table be the one you choose.”</span></div>
        </div>
      </div>
      <div class="duel-stakes"><b>Stakes:</b> A friendly, ceremonial duel with no penalties. Losing costs nothing and can be retried whenever Ultima is ready; winning completes the original-arc finale and opens the second act, <b>Starfall Begins</b>.</div>
      <div class="duel-actions"><button class="secondary-button" data-close>TAKE A MOMENT</button><button class="primary-button" data-ceremonial-start>BEGIN THE CEREMONIAL DUEL</button></div>`, 'wide story-modal');
  }

  const recoveryList = () => Array.isArray(state.recoveries) ? state.recoveries : (state.pendingRecovery ? [state.pendingRecovery] : []);
  const syncRecoveryFocus = () => { state.pendingRecovery = recoveryList()[0] || null; };
  function addRecovery(item, holder) {
    if (!Array.isArray(state.recoveries)) state.recoveries = state.pendingRecovery ? [state.pendingRecovery] : [];
    if (!state.recoveries.some(r => r.item === item)) state.recoveries.push({item, holder});
    else state.recoveries.forEach(r => { if (r.item === item) r.holder = holder; });
    syncRecoveryFocus();
  }
  function clearRecovery(itemId) {
    if (Array.isArray(state.recoveries)) state.recoveries = state.recoveries.filter(r => r.item !== itemId);
    if (state.pendingRecovery && state.pendingRecovery.item === itemId) state.pendingRecovery = null;
    syncRecoveryFocus();
  }
  function acquireItem(itemId, silent=false) {
    const item = relicById(itemId);
    if (!item) return false;
    const wasOwned = !!state.items[itemId];
    state.items[itemId] = true;
    state.itemsEarned[itemId] = true;
    clearRecovery(itemId);
    if (!wasOwned && !silent) toast(`${item.name} claimed — ${item.alter} can speak with Ultima`);
    return !wasOwned;
  }

  // ---------------------------------------------------------------------------
  // House
  // ---------------------------------------------------------------------------
  function openHouse(note='') {
    const h = state.house;
    if (!h.owned) {
      openModal(`<div class="modal-head"><div><div class="modal-kicker">HARBOR COTTAGE / VILLA • HOME OWNERSHIP</div><h2>A villa beside the harbor</h2><p class="modal-sub">A scenic coastal property with space for a relic gallery, a card-display trophy shelf, a sunset overlook bench, and a shared life. Duel Coins only; Star Chips remain tournament-only.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
        <p class="consent-note">Every duel, Circuit round, and Shadow Game can fund the house. Your existing coins and cards stay untouched until you choose to buy.</p>
        <div class="modal-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-buy-house ${state.money<HOUSE_DEF.price?'disabled':''}>BUY HARBOR COTTAGE / VILLA • ◈ ${HOUSE_DEF.price.toLocaleString()}</button></div>
        <div class="modal-footer"><span class="footer-note">DUEL COINS ${state.money.toLocaleString()} • NEED ◈ ${HOUSE_DEF.price.toLocaleString()}</span><span class="tag gold">LIFETIME SHARED HOME</span></div>`, 'small');
      return;
    }
    const upgrades = HOUSE_DEF.upgrades.map(u => {
      const built = h.upgrades.includes(u.id);
      return `<article class="house-card ${built?'owned':''}"><b>${u.glyph} ${esc(u.name)}${built?' • BUILT':''}</b><small>${esc(u.desc)}</small><button class="buy-button" data-buy-upgrade="${u.id}" ${built || state.money<u.price ? 'disabled' : ''}>${built?'BUILT':`BUILD • ◈ ${u.price}`}</button></article>`;
    }).join('');
    const trophies = h.upgrades.includes('trophyShelf')
      ? `<div class="house-panel"><h3 class="journal-section-title">TROPHY SHELF • ${houseTrophies().length} DISPLAYED</h3><div class="choice-summary">${houseTrophies().slice(-12).map(t=>`<span class="tag gold" title="${esc(t.note)}">${t.glyph} ${esc(t.name)}</span>`).join('') || '<span class="tag">Win duels and Circuit titles to fill the shelf.</span>'}</div></div>`
      : '';
    const guests = eveningGuestOptions();
    const guestButtons = h.upgrades.includes('overlook')
      ? `<div class="house-panel"><h3 class="journal-section-title">PRIVATE EVENING CONVERSATIONS</h3><p class="modal-sub">Invite an adult heroine you trust (30+ affinity) for a quiet evening at the villa or coastal overlook.</p>${guests.length?`<div class="duel-actions">${guests.map(g=>`<button class="secondary-button" data-house-evening="${g.id}">INVITE ${esc(g.name.toUpperCase())}</button>`).join('')}</div>`:'<p class="consent-note">Build trust with a heroine through her personal story to unlock evening invitations.</p>'}</div>`
      : '';
    const spouse = spouseName();
    const wifeLine = spouse && h.dailyGreetings[h.spouse] ? `<p class="dialogue-copy"><b>${esc(spouse)} greets you:</b> ${esc(h.dailyGreetings[h.spouse])}</p>` : '';
    const passive = wifePassive();
    const marriedLines = PARTNER_IDS.filter(id => state.relationships[id].married && HOUSE_LINES[id]).map(id => HOUSE_LINES[id]);
    const promiseInfo = !state.inventory.promiseRing
      ? `<div class="consent-note">Promise Ring: available when a heroine reaches 100 Affinity, completes her final personal quest, and the villa has its Relic Gallery, Trophy Shelf, and Coastal Overlook Bench. ${(() => { const ready = HEROINE_PROFILES.find(x => (state.heroineBonds[x.id]?.affinity||0) >= 100 && state.heroineBonds[x.id]?.questDone); return ready ? `${ready.name} is ready.` : 'No heroine has reached all three requirements yet.'; })()}</div>`
      : `<div class="duel-actions"><button class="primary-button" data-overlook-proposal>PROPOSE AT THE SUNSET OVERLOOK • ${esc(spouseName() || 'CHOOSE YOUR ROUTE')}</button></div>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">HARBOR COTTAGE / VILLA • ${h.upgrades.length}/${HOUSE_DEF.upgrades.length} IMPROVEMENTS • DUEL COINS ${state.money.toLocaleString()}</div><h2>${esc(spouse ? `${spouse} & Ultima’s harbor home` : 'Ultima’s harbor villa')}</h2><p class="modal-sub">${note ? esc(note) : spouse ? `Married life at the villa. ${passive ? `${passive.name}: ${passive.desc} in every duel.` : ''}` : 'Rest here to restore duel spirit, display trophies, share quiet evenings, and build the Promise Ring future.'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml(spouse ? [spouse,'Ultima'] : guests.slice(0,2).map(g=>g.name), spouse || guests[0]?.name || 'Ultima', spouse ? [[spouse,h.dailyGreetings[h.spouse] || WIFE_GREETINGS[h.spouse]],['Ultima','I’m home.']] : null, note || '')}
      ${wifeLine}
      ${marriedLines.length ? `<p class="dialogue-copy" style="min-height:0">${esc(marriedLines.join(' '))}</p>` : ''}
      <div class="duel-actions"><button class="primary-button" data-house-rest>${h.rested?'REST AGAIN':'REST AT HOME • RESTORE DUEL SPIRIT'}</button>${villaReady()?'<span class="tag teal">VILLA COMPLETE</span>':'<span class="tag gold">ADD RELIC GALLERY, TROPHY SHELF & OVERLOOK TO COMPLETE THE VILLA</span>'}</div>
       <div class="house-panel"><h3 class="journal-section-title">POST-GAME DAILY LIFE • NO CALENDAR LOCKS</h3><p class="modal-sub">Repeat any activity whenever you like. These scenes are saved as shared memories, not limited by real-world time.</p><div class="duel-actions"><button class="secondary-button" data-home-activity="coffee">☕ MORNING COFFEE ON THE BALCONY</button><button class="secondary-button" data-home-activity="sparring">⚔ SPAR IN THE YARD</button><button class="primary-button" data-open-lounge>♜ ENTER GUEST LOUNGE • 3 PLAYABLE MINI-GAMES</button><button class="secondary-button" data-tag-practice>⚔ 2V2 ROOFTOP TAG PRACTICE</button>${h.maiSunsetUnlocked?'<button class="secondary-button" data-mai-sunset>MAI • PRIVATE SUNSET CONVERSATION</button>':''}${h.pierSceneUnlocked?'<button class="secondary-button" data-pier-scene>☀ LANTERN PIER • ROMANTIC SUNSET WALK</button>':''}</div>${spouse?`<h3 class="journal-section-title" style="margin-top:12px">REPEATABLE HARBOR DATES • ${esc(spouse.toUpperCase())}</h3><div class="duel-actions">${['lanternWalk','moonlitPier','starlightOverlook'].map(id=>`<button class="secondary-button" data-postgame-date="${id}">${id==='lanternWalk'?'LANTERN GARDEN WALK':id==='moonlitPier'?'MOONLIT PIER':'STARLIGHT OVERLOOK'}</button>`).join('')}</div>`:`<p class="consent-note">Unmarried? The house stays yours. Visit a romance route to confess your feelings and, when its trust and Promise Ring conditions are met, propose and hold the wedding cutscene here.</p>`}</div>
      ${h.upgrades.includes('relics') ? `<p class="consent-note">Relic Gallery: ${relicCount()}/7 Millennium Items safely displayed. ${h.spiritBonus ? `Duel spirit restored: +${h.spiritBonus} LP on your next duel.` : 'Rest to restore duel spirit.'}</p>` : ''}
       ${trophies}${guestButtons}${promiseInfo}${state.story.dawnOfTheDuel?`<div class="house-panel"><h3 class="journal-section-title">THE ISLES REMEMBER • ENDGAME</h3><p class="modal-sub">${state.epilogue?.legendsWon?`Starfall Legends Exhibition complete • ${state.epilogue?.trueFinaleSeen?'Dawn Over Starfall Isles witnessed':'sunrise finale '+(['echoesWronged','unsealedRemnant','duelistLegacy'].every(id=>state.story[id])?'ready':'awaiting epilogue quests')}`:`Six-round Starfall Legends Exhibition: Joey, Pegasus, Yugi, Kaiba, Mai, then a manifested Pharaoh spirit deck at full strength. Progress saves after each round.`}</p><div class="duel-actions">${state.epilogue?.legendsWon?`<button class="secondary-button" data-true-finale ${['echoesWronged','unsealedRemnant','duelistLegacy'].every(id=>state.story[id])?'':'disabled'}>${state.epilogue?.trueFinaleSeen?'REPLAY DAWN OVER STARFALL ISLES':'TRIGGER DAWN OVER STARFALL ISLES'}</button><button class="secondary-button" data-legends-replay>REPLAY LEGENDS BRACKET</button>`:`<button class="primary-button" data-legends-start>ENTER / CONTINUE STARFALL LEGENDS EXHIBITION • ${state.epilogue?.legendsRound||0}/6</button>`}</div></div>`:''}
       <div class="house-panel"><h3 class="journal-section-title">ESTATE & ROOMS</h3><p class="modal-sub">${h.estates?.includes('sovereign')?'Starfall Sovereign Estate • all six new rooms unlocked.':h.estates?.includes('cliff')?'Crescent Cliff Villa • rooftop, dock, and Millennium Vault rooms available as story allows.':'Your current home is preserved. Renovate into Crescent Cliff Villa or Starfall Sovereign Estate, or fund rooms individually.'}</p><div class="duel-actions"><button class="primary-button" data-house-rooms>OPEN HOUSE ROOMS</button></div><div class="house-grid">${Object.values(ESTATE_TIERS).map(t=>`<article class="house-card ${h.estates?.includes(t.id)?'owned':''}"><b>${esc(t.name)}${h.estates?.includes(t.id)?' • BUILT':''}</b><small>Unlocks ${t.rooms.length} new interactive rooms. Individual room renovations are also available below.</small><button class="buy-button" data-buy-estate="${t.id}" ${h.estates?.includes(t.id)||state.money<t.price||(t.id==='sovereign'&&!h.estates?.includes('cliff'))?'disabled':''}>${h.estates?.includes(t.id)?'BUILT':`UPGRADE • ◈ ${t.price}`}</button></article>`).join('')}</div></div>
       <div class="duel-actions"><button class="secondary-button" data-open-house>BACK TO HOUSE OVERVIEW</button></div>
       <div class="house-grid">${upgrades}</div>
      ${spouse ? `<div class="house-panel"><h3 class="journal-section-title">SPOUSE AT THE HARBOR HOUSE</h3><p class="dialogue-copy">${esc(h.dailyGreetings[h.spouse] || WIFE_GREETINGS[h.spouse] || '')}</p><p class="modal-sub">${esc(passive ? `Partner Relic passive: ${passive.name} — ${passive.desc}.` : '')} ${esc(WIFE_CHEERS[h.spouse] || '')}</p></div>` : ''}
      <div class="modal-footer"><span class="footer-note">HOME OWNED • ${spouse ? `MARRIED TO ${spouse.toUpperCase()} • ${passive ? passive.name.toUpperCase() : ''}` : partnerDisplay().length?`SHARED WITH ${partnerDisplay().join(' & ').toUpperCase()}`:'NO SPOUSE YET'} • PROMISE RING ${state.inventory.promiseRing?'READY':'LOCKED'}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function buyHouse() {
    if (state.house.owned) return;
    if (state.money < HOUSE_DEF.price) { toast('Not enough duel coins for the cottage'); return; }
    state.money -= HOUSE_DEF.price;
    state.house.owned = true;
    state.majorChoices['Harbor Cottage'] = 'good';
    save(); updateHud(); toast('Harbor Cottage / Villa purchased'); openHouse();
  }
  function buyUpgrade(id) {
    const u = HOUSE_UPGRADE_BY_ID ? HOUSE_UPGRADE_BY_ID(id) : HOUSE_DEF.upgrades.find(x => x.id === id);
    if (!u || !state.house.owned || state.house.upgrades.includes(id)) return;
    if (state.money < u.price) { toast('Not enough duel coins for that room'); return; }
    state.money -= u.price; state.house.upgrades.push(id);
    save(); updateHud(); checkPromiseRing(); toast(`${u.name} built`); openHouse();
  }
  function restAtHome() {
    if (!state.house.owned) return;
    state.house.rested = true;
    state.house.spiritBonus = state.house.upgrades.includes('relics') ? 300 : 150;
    save(); updateHud();
    openHouse(`Ultima rests beside the harbor windows and lets the noise of the Circuit fade. Duel spirit restored: +${state.house.spiritBonus} LP will carry into your next duel.${state.house.spouse ? ` ${spouseName()} sits nearby, smiling. “Rest when you need it. The sea will still be here tomorrow.”` : ''}`);
  }
  const LOUNGE_PUZZLES = [
    {title:'Opening: Clear the Lane',field:'Celtic Guardian • 1400 ATK',hand:['Battle Chant','Direct Attack'],foe:'Harbor Guard • 1200 ATK',solution:['Battle Chant','Direct Attack']},
    {title:'Equip Timing',field:'Stone Swordsman • 1600 ATK',hand:['Moonlit Edge','Direct Attack'],foe:'Dock Sentinel • 1900 ATK',solution:['Moonlit Edge','Direct Attack']},
    {title:'Break the Ward',field:'Harbor Scout • 1300 ATK',hand:['Dispel Sigil','Direct Attack'],foe:'Ward Golem • 1500 ATK',solution:['Dispel Sigil','Direct Attack']},
    {title:'Two-Step Finish',field:'Twinblade Adept • 1800 ATK',hand:['Rallying Cry','Direct Attack'],foe:'Crescent Knight • 2200 ATK',solution:['Rallying Cry','Direct Attack']},
    {title:'The Baited Trap',field:'Gale Duelist • 1500 ATK',hand:['Feint','Piercing Strike','Direct Attack'],foe:'Mirror Guard • 2000 ATK',solution:['Feint','Piercing Strike','Direct Attack']},
    {title:'Shatter the Seal',field:'Rune Breaker • 1700 ATK',hand:['Seal Break','Starfall Lance','Direct Attack'],foe:'Archive Warden • 2300 ATK',solution:['Seal Break','Starfall Lance','Direct Attack']},
    {title:'A Friend’s Opening',field:'Yugi’s Apprentice • 1600 ATK',hand:['Team Signal','Dark Magician’s Echo','Direct Attack'],foe:'Iron Colossus • 2600 ATK',solution:['Team Signal','Dark Magician’s Echo','Direct Attack']},
    {title:'No Wasted Energy',field:'Cyber Scout • 1900 ATK',hand:['Overclock','Photon Blade','Direct Attack'],foe:'Firewall Dragon • 2800 ATK',solution:['Overclock','Photon Blade','Direct Attack']},
    {title:'Turn the Shadow',field:'Dawn Guardian • 2100 ATK',hand:['Lightseal','Reversal Strike','Direct Attack'],foe:'Abyssal Knight • 3000 ATK',solution:['Lightseal','Reversal Strike','Direct Attack']},
    {title:'Final Puzzle: One Clear Line',field:'Ultima’s Vanguard • 2400 ATK',hand:['Unseal the Field','Starfall Oath','Omega Strike','Direct Attack'],foe:'Pharaoh’s Trial • 4000 LP',solution:['Unseal the Field','Starfall Oath','Omega Strike','Direct Attack']}
  ];
  function loungeCompanions(){
    const list=[{id:'yugi',name:'Yugi Muto'},{id:'joey',name:'Joey Wheeler'},{id:'mai',name:'Mai Valentine'},{id:'tea',name:'Tea Gardner'}];
    const partner=tournamentPartner();
    if(partner&&!list.some(x=>x.id===partner))list.push({id:partner,name:tournamentPartnerName()});
    for(const h of HEROINE_PROFILES)if((state.heroineBonds[h.id]?.affinity||0)>=10&&!list.some(x=>x.id===h.id))list.push({id:h.id,name:h.name});
    return list;
  }
  function loungeMemoryLine(name){
    const choices=Object.values(state.majorChoices||{});
    const recent=choices.slice(-5);
    if(recent.some(v=>v==='bad')||state.reputation<0)return `${name} lowers their voice. “I know some of your choices have been rough. I’m here to play, but I hope you’ll keep the people around you in mind.”`;
    if(recent.some(v=>v==='good')||state.reputation>0)return `${name} grins. “People around the harbor still talk about the times you did the right thing when it mattered. That’s a pretty good way to show up for game night.”`;
    return `${name} settles in beside the lounge table. “No stakes, no bracket. Let’s just have a good game.”`;
  }
  function openGuestLounge(){
    if(!state.house.owned){toast('The Guest Lounge is inside Harbor House.');return;}
    const l=state.house.lounge||(state.house.lounge={});
    if(!l.companion)l.companion='yugi';if(!l.poolWins)l.poolWins={};if(!l.puzzleSolved)l.puzzleSolved={};if(!Array.isArray(l.puzzleSelection))l.puzzleSelection=[];if(!Array.isArray(l.arcadeScores))l.arcadeScores=[];if(!Number.isFinite(l.puzzleIndex))l.puzzleIndex=0;if(!Number.isFinite(l.arcadeHighScore))l.arcadeHighScore=0;if(!Number.isFinite(l.cardShards))l.cardShards=0;
    const names=loungeCompanions();if(!names.some(x=>x.id===l.companion))l.companion='yugi';
    const selected=names.find(x=>x.id===l.companion)||names[0];
    const wins=Object.values(state.tournaments||{}).reduce((n,t)=>n+(t.wins||0),0);
    openModal(`<div class="modal-head"><div><div class="modal-kicker">HARBOR HOUSE • GUEST LOUNGE & DUELIST TAVERN</div><h2>Game night at the fireplace</h2><p class="modal-sub">A cozy lounge, a little friendly competition, and no risk to your deck or tournament record.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="house-panel"><label class="lounge-companion-label" for="loungeCompanion">PLAY WITH</label><select id="loungeCompanion" class="lounge-select">${names.map(n=>`<option value="${esc(n.id)}" ${n.id===l.companion?'selected':''}>${esc(n.name)}</option>`).join('')}</select><p class="dialogue-copy">${esc(loungeMemoryLine(selected.name))}</p><p class="consent-note">Championship wins remembered: ${wins} • Duel Coins: ◈ ${state.money} • Card Shards: ${l.cardShards||0}</p></div><div class="lounge-game-grid"><button class="lounge-game-card" data-lounge-game="pool"><span>🎱</span><b>Harbor Billiards</b><small>Touch drag-to-aim, pull back for power. First to sink 3 wins.</small><em>${Object.values(l.poolWins||{}).reduce((a,n)=>a+n,0)} matches won</em></button><button class="lounge-game-card" data-lounge-game="puzzle"><span>✦</span><b>Millennium Duel Puzzles</b><small>10 one-turn lethal boards. Find the exact card-and-attack sequence.</small><em>${Object.keys(l.puzzleSolved||{}).length}/10 solved • ${l.cardShards||0} Card Shards</em></button><button class="lounge-game-card" data-lounge-game="arcade"><span>🚀</span><b>Retro Starfall Arcade</b><small>Tap the cabinet screen to fire and clear the incoming wave.</small><em>Personal best: ${l.arcadeHighScore||0}</em></button></div><div class="modal-footer"><span class="footer-note">YOUR CHOICES AND COMPANIONS ARE REMEMBERED • SAVED LOCALLY</span><button class="secondary-button" data-open-house>BACK TO HARBOR HOUSE</button></div>`, 'wide');
    const select=$('#loungeCompanion');if(select)select.addEventListener('change',()=>{l.companion=select.value;save();openGuestLounge();});
  }
  function openLoungeGame(kind){
    const l=state.house.lounge, companion=loungeCompanions().find(x=>x.id===l.companion)||{id:'yugi',name:'Yugi Muto'};
    if(kind==='pool')return openPoolGame(companion);
    if(kind==='puzzle')return openDuelPuzzle(companion);
    if(kind==='arcade')return openArcadeGame(companion);
  }
  function openPoolGame(companion){
    const l=state.house.lounge;let sunk=0,shots=0,drag=null,finished=false,balls=[{x:.34,y:.34},{x:.66,y:.32},{x:.55,y:.64}],cue={x:.5,y:.78};
    const banter=companion.id==='joey'?'“Corner pocket, baby! Okay, your shot.”':companion.id==='mai'?'“That angle was better than I expected. Don’t get smug.”':companion.id==='yugi'?'“Nice control. I can see you thinking through the table.”':'“A little friendly competition is exactly what I needed.”';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">GUEST LOUNGE • HARBOR BILLIARDS • ${esc(companion.name.toUpperCase())}</div><h2>Quick 8-Ball • trick-shot table</h2><p class="modal-sub">Drag from the white cue ball away from your intended shot; release to strike. Sink three striped balls before taking five shots.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><canvas id="poolCanvas" class="lounge-canvas" width="720" height="420" aria-label="Touch pool table: drag from the cue ball to aim and shoot"></canvas><div class="lounge-scoreline" id="poolStatus">Balls sunk: 0/3 • Shots: 0/5</div><p class="consent-note">${esc(loungeMemoryLine(companion.name))}</p><div class="duel-actions"><button class="secondary-button" data-open-lounge>LEAVE TABLE</button></div>`, 'wide');
    const canvas=$('#poolCanvas'),ctx=canvas?.getContext('2d'),status=$('#poolStatus');if(!canvas||!ctx)return;
    const pockets=[[.04,.06],[.5,.035],[.96,.06],[.04,.94],[.5,.965],[.96,.94]];
    function draw(){const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#533923';ctx.fillRect(0,0,w,h);ctx.fillStyle='#17664d';ctx.fillRect(22,22,w-44,h-44);ctx.strokeStyle='#bd925a';ctx.lineWidth=5;ctx.strokeRect(22,22,w-44,h-44);for(const [x,y]of pockets){ctx.beginPath();ctx.fillStyle='#10151a';ctx.arc(x*w,y*h,13,0,Math.PI*2);ctx.fill();}balls.forEach((b,i)=>{if(!b.potted){ctx.beginPath();ctx.fillStyle=['#e5ad45','#4d84bc','#b94e53'][i];ctx.arc(b.x*w,b.y*h,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}});ctx.beginPath();ctx.fillStyle='#f3f1e5';ctx.arc(cue.x*w,cue.y*h,12,0,Math.PI*2);ctx.fill();if(drag){ctx.strokeStyle='rgba(255,245,190,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cue.x*w,cue.y*h);ctx.lineTo(drag.x,drag.y);ctx.stroke();}}
    function pocketNear(b){return pockets.some(([x,y])=>Math.hypot((b.x-x)*canvas.width,(b.y-y)*canvas.height)<35);}
    canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;if(Math.hypot(x-cue.x*canvas.width,y-cue.y*canvas.height)<42){drag={x,y};canvas.setPointerCapture(e.pointerId);draw();}});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;const r=canvas.getBoundingClientRect();drag={x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};draw();});
    canvas.addEventListener('pointerup',()=>{if(!drag||finished)return;shots++;const dx=cue.x*canvas.width-drag.x,dy=cue.y*canvas.height-drag.y,mag=Math.hypot(dx,dy)||1,ux=dx/mag,uy=dy/mag,power=Math.min(1,mag/220);const hit=balls.find(b=>!b.potted&&Math.abs((b.x-cue.x)*uy-(b.y-cue.y)*ux)<.045&&((b.x-cue.x)*ux+(b.y-cue.y)*uy)>0);if(hit&&power>.18){hit.x+=ux*.3*power;hit.y+=uy*.3*power;if(pocketNear(hit)){hit.potted=true;sunk++;}else{hit.x=Math.max(.09,Math.min(.91,hit.x));hit.y=Math.max(.09,Math.min(.91,hit.y));}}cue.x=.5+(Math.random()-.5)*.06;cue.y=.78;drag=null;status.textContent=`Balls sunk: ${sunk}/3 • Shots: ${shots}/5${sunk>=3?' • TABLE WON!':shots>=5?' • Match over':''}`;draw();if(sunk>=3){finished=true;l.poolWins[companion.id]=(l.poolWins[companion.id]||0)+1;l.loungeGames++;state.money+=90;if(state.heroineBonds[companion.id])state.heroineBonds[companion.id].affinity=Math.min(100,(state.heroineBonds[companion.id].affinity||0)+2);if(state.relationships[companion.id])state.relationships[companion.id].affection=Math.min(5,(state.relationships[companion.id].affection||0)+1);state.majorChoices[`Guest Lounge • Harbor Billiards with ${companion.name}`]='good';save();status.textContent=`You win! +90 Duel Coins • affinity +2 • ${banter}`;sfx('win');}else if(shots>=5){finished=true;l.loungeGames++;save();status.textContent=`${companion.name} wins this friendly round. ${banter}`;}});
    draw();
  }
  function openDuelPuzzle(companion){
    const l=state.house.lounge;l.puzzleIndex=Math.max(0,Math.min(9,Number(l.puzzleIndex)||0));const idx=l.puzzleIndex,p=LOUNGE_PUZZLES[idx];l.puzzleSelection=[];
    openModal(`<div class="modal-head"><div><div class="modal-kicker">GUEST LOUNGE • MILLENNIUM DUEL PUZZLE ${idx+1}/10</div><h2>${esc(p.title)}</h2><p class="modal-sub">One turn. Lethal is guaranteed if you play the exact sequence. Solve rewards are once per puzzle.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="puzzle-board"><div class="puzzle-side"><b>YOUR FIELD</b><span>${esc(p.field)}</span><small>Energy: ${p.solution.length} • Main phase</small></div><div class="puzzle-side enemy"><b>OPPONENT FIELD</b><span>${esc(p.foe)}</span><small>Opponent LP: 1000 • Cannot respond</small></div></div><h3 class="journal-section-title">YOUR HAND • SELECT ACTIONS IN ORDER</h3><div class="puzzle-actions">${p.hand.map((a,i)=>`<button class="choice-button" data-puzzle-action="${i}"><b>${esc(a)}</b><small>${i===p.hand.length-1?'Declare the final attack':'Play or activate this card'}</small></button>`).join('')}</div><p class="lounge-scoreline" id="puzzleStatus">Sequence: empty</p><div class="duel-actions"><button class="secondary-button" data-puzzle-reset>RESET SEQUENCE</button><button class="primary-button" data-puzzle-check>RESOLVE TURN</button><button class="secondary-button" data-open-lounge>BACK TO LOUNGE</button></div><div class="modal-footer"><span class="footer-note">${Object.keys(l.puzzleSolved||{}).length}/10 SOLVED • ${l.cardShards||0} CARD SHARDS</span><button class="secondary-button" data-puzzle-next ${idx>=9?'disabled':''}>NEXT PUZZLE →</button></div>`, 'wide');
  }
  function puzzleAction(index){const l=state.house.lounge,p=LOUNGE_PUZZLES[l.puzzleIndex],btn=$(`[data-puzzle-action="${index}"]`);if(!p||!btn)return;l.puzzleSelection.push(p.hand[index]);const status=$('#puzzleStatus');if(status)status.textContent=`Sequence: ${l.puzzleSelection.map(esc).join(' → ')}`;}
  function checkPuzzle(){const l=state.house.lounge,p=LOUNGE_PUZZLES[l.puzzleIndex],solution=p.solution;if(l.puzzleSelection.length!==solution.length||l.puzzleSelection.some((a,i)=>a!==solution[i])){toast('Not lethal yet. Reset and reconsider the card order.');return;}const key=String(l.puzzleIndex),fresh=!l.puzzleSolved[key];if(fresh){l.puzzleSolved[key]=true;l.cardShards=(l.cardShards||0)+1;if(l.puzzleIndex===2||l.puzzleIndex===5||l.puzzleIndex===8||l.puzzleIndex===9){const foil=[24,25,35,41][[2,5,8,9].indexOf(l.puzzleIndex)];state.cards=state.cards||[];if(!state.cards.includes(foil))state.cards.push(foil);state.foilCards=state.foilCards||[];if(!state.foilCards.includes(foil))state.foilCards.push(foil);}l.loungeGames++;state.majorChoices[`Guest Lounge • Millennium Puzzle ${l.puzzleIndex+1}`]='good';save();}openModal(`<div class="modal-head"><div><div class="modal-kicker">MILLENNIUM DUEL PUZZLE • ${fresh?'SOLVED':'ALREADY CLEARED'}</div><h2>One-turn victory!</h2><p class="modal-sub">${fresh?'+1 Card Shard'+([2,5,8,9].includes(l.puzzleIndex)?' • rare foil added to your collection':''):'Your reward was already claimed; replay freely.'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml([loungeCompanions().find(x=>x.id===l.companion)?.name||'Yugi Muto','Ultima'],loungeCompanions().find(x=>x.id===l.companion)?.name||'Yugi Muto',[[loungeCompanions().find(x=>x.id===l.companion)?.name||'Yugi Muto','That was the exact line! The board looked impossible until you found the opening.']], 'Puzzle solved.') }<div class="duel-actions"><button class="primary-button" data-puzzle-next>${l.puzzleIndex<9?'NEXT PUZZLE':'RETURN TO LOUNGE'}</button><button class="secondary-button" data-open-lounge>LOUNGE MENU</button></div>`, 'small');}
  function openArcadeGame(companion){
    const l=state.house.lounge;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">GUEST LOUNGE • RETRO STARFALL ARCADE</div><h2>Harbor Star Blaster</h2><p class="modal-sub">Tap the playfield to fire at incoming monsters. Clear as many as you can in 20 seconds; Yugi and friends’ scores are on the board.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><canvas id="arcadeCanvas" class="lounge-canvas arcade-canvas" width="720" height="420" aria-label="Tap to fire at arcade monsters"></canvas><div class="lounge-scoreline" id="arcadeStatus">Ready • Touch the screen to fire • Personal best ${l.arcadeHighScore||0}</div><div class="duel-actions"><button class="primary-button" id="arcadeStart" data-arcade-start>START 20-SECOND RUN</button><button class="secondary-button" data-open-lounge>BACK TO LOUNGE</button></div><div class="house-panel"><b>HIGH SCORES</b><div id="arcadeBoard">${arcadeBoardHtml(l)}</div></div>`, 'wide');
    const c=$('#arcadeCanvas'),ctx=c?.getContext('2d'),status=$('#arcadeStatus');if(!c||!ctx)return;let running=false,score=0,until=0,last=0,targets=[],shots=[];
    function draw(t=0){if(!c.isConnected)return;const w=c.width,h=c.height;ctx.fillStyle='#101c33';ctx.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=(i*97)%w,y=(i*53)%h;ctx.fillStyle='rgba(220,235,255,.55)';ctx.fillRect(x,y,2,2);}ctx.fillStyle='#66d6d0';ctx.fillRect(w/2-22,h-40,44,22);targets.forEach(o=>{ctx.fillStyle=o.color;ctx.beginPath();ctx.arc(o.x,o.y,15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#161824';ctx.fillRect(o.x-7,o.y-3,4,4);ctx.fillRect(o.x+4,o.y-3,4,4);});shots.forEach(s=>{ctx.fillStyle='#ffe68f';ctx.fillRect(s.x-2,s.y-8,4,12);});if(running){const now=performance.now();if(now-last>650){targets.push({x:30+Math.random()*(w-60),y:-15,vy:1.2+Math.random()*1.5,color:['#dd6780','#83c978','#77b6ed'][Math.floor(Math.random()*3)]});last=now;}targets.forEach(o=>o.y+=o.vy);shots.forEach(s=>s.y-=7);for(let i=targets.length-1;i>=0;i--){const j=shots.findIndex(s=>Math.hypot(s.x-targets[i].x,s.y-targets[i].y)<20);if(j>=0){targets.splice(i,1);shots.splice(j,1);score+=10;}else if(targets[i].y>h-50)targets.splice(i,1);}shots=shots.filter(s=>s.y>0);const remaining=Math.max(0,Math.ceil((until-now)/1000));status.textContent=`${remaining}s remaining • Score ${score} • Best ${l.arcadeHighScore||0}`;if(now>=until){running=false;l.arcadeScores.push({name:companion.name,score});l.arcadeScores=l.arcadeScores.slice(-10);if(score>l.arcadeHighScore)l.arcadeHighScore=score;l.loungeGames++;save();status.textContent=`Run over • ${score} points • ${score>=l.arcadeHighScore?'NEW PERSONAL BEST!':'Personal best '+l.arcadeHighScore}`;const board=$('#arcadeBoard');if(board)board.innerHTML=arcadeBoardHtml(l);}requestAnimationFrame(draw);}}
    c.addEventListener('pointerdown',e=>{if(!running)return;const r=c.getBoundingClientRect();shots.push({x:(e.clientX-r.left)*c.width/r.width,y:c.height-48});sfx('click');});
    $('#arcadeStart')?.addEventListener('click',()=>{if(running)return;running=true;score=0;targets=[];shots=[];last=0;until=performance.now()+20000;status.textContent='20s remaining • Score 0';requestAnimationFrame(draw);});draw();
  }
  function arcadeBoardHtml(l){const defaults=[{name:'Yugi',score:120},{name:'Joey',score:90},{name:'Mai',score:80}];return [...defaults,...(l.arcadeScores||[]),{name:'Ultima • Best',score:l.arcadeHighScore||0}].sort((a,b)=>b.score-a.score).slice(0,5).map((x,i)=>`<span class="tag ${i===0?'gold':''}">${i+1}. ${esc(x.name)} • ${x.score}</span>`).join('');}
  function checkPromiseRing() {
    const ready = HEROINE_PROFILES.filter(h => (state.heroineBonds[h.id]?.affinity || 0) >= 100 && state.heroineBonds[h.id]?.questDone);
    if (state.inventory.promiseRing || !villaReady() || !ready.length || state.house.spouse) return;
    state.inventory.promiseRing = true;
    save(); updateHud();
    toast('Promise Ring unlocked at the Harbor Villa');
  }
  function openEvening(id) {
    const h = heroineById(id), b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!state.house.owned || !state.house.upgrades.includes('overlook') || !h || !b || b.affinity < 30) return;
    const line = EVENING_CONVERSATIONS[id] || `${h.name} shares a quiet evening with Ultima beside the harbor lights.`;
    openHouse(`Private evening with ${h.name}: ${line}`);
  }
  const POSTGAME_DATE_LINES = {
    tea:{lanternWalk:'Tea walks slowly beneath the lanterns. “I spent so long worrying about whether you would come back from the dark. Tonight I just want to be here—with you, without needing to be brave for anyone.”',moonlitPier:'Tea rests her elbows on the pier rail. “We don’t have to solve the whole future tonight. Tell me one small thing you’re looking forward to, and I’ll tell you mine.”',starlightOverlook:'Tea takes Ultima’s hand as the harbor lights come on. “You kept choosing to let people matter. I love that about you—not because it made you perfect, but because it kept you human.”'},
    mai:{lanternWalk:'Mai keeps pace without looking away from the path. “I used to think standing alone was the only way not to be disappointed. I still like my space. I just like choosing to share it with you, too.”',moonlitPier:'Mai leans against the rail. “No audience, no bracket. You can stop performing for one evening, Ultima. I already know what you look like when you’re trying.”',starlightOverlook:'Mai smiles into the wind. “You don’t need to win every night. Just keep being honest with me when the stakes are real. That’s harder—and worth more.”'},
    serenity:{lanternWalk:'Serenity links her arm through Ultima’s. “I feel safe when you let me see the tired parts, too. You don’t have to turn every worry into something you can defeat.”',moonlitPier:'Serenity listens to the waves. “I used to think courage meant never being afraid. Now I think it means telling someone you’re scared and letting them stay.”',starlightOverlook:'Serenity rests her head against his shoulder. “We made a home out of small, kind choices. I want to keep making them with you.”'},
    ishizu:{lanternWalk:'Ishizu lets the Necklace rest beneath her collar. “For once, I am not searching the future. I am grateful to stand in one quiet evening that belongs to us.”',moonlitPier:'Ishizu watches the tide without consulting the Necklace. “I have seen many possible endings. None of them can tell me what this moment means. Only we can.”',starlightOverlook:'Ishizu turns toward Ultima. “The future is not a verdict. It is a question we answer together, one ordinary evening at a time.”'},
    rebecca:{lanternWalk:'Rebecca tucks her ledger away. “I promised myself I’d stop measuring every moment. I’m trying. So—no data, no predictions. Just tell me what made you smile today.”',moonlitPier:'Rebecca admits the numbers still run through her head, then laughs. “I can’t calculate how much I love this quiet. I’m choosing not to try.”',starlightOverlook:'Rebecca watches the harbor lights appear. “The best result wasn’t on any model. It was building a life where neither of us has to be the answer to everything.”'},
    vivian:{lanternWalk:'Vivian lets the strategy notes stay at home. “I know how to protect a name. I’m learning how to enjoy the life behind it. This walk feels like practice.”',moonlitPier:'Vivian speaks about her sister, then about herself. “I can honor where I came from without letting it decide every step. Thank you for making room for both.”',starlightOverlook:'Vivian takes Ultima’s hand. “No trophy, no family legacy, no perfect plan. Just a future I chose. That feels like the bravest thing I’ve done.”'},
    darkMagicianGirl:{lanternWalk:'Dark Magician Girl’s glow softens beneath the lanterns. “I used to think I had to sparkle so everyone knew I belonged. With you, quiet feels like proof enough.”',moonlitPier:'She swings her feet over the pier edge. “I began as an image in someone else’s mind. Every evening I choose for myself makes me feel more real.”',starlightOverlook:'Dark Magician Girl looks toward the stars. “No spell wrote this moment for me. I chose it, I chose you, and I want to keep choosing what comes next.”'}
  };
  function openHomeActivity(kind) {
    if (!state.house.owned || !['coffee','sparring'].includes(kind)) return;
    const epi=state.epilogue||(state.epilogue={forgiven:{},homeActivities:{},dates:{},mentorLesson:null,monument:false});
    epi.homeActivities[kind]=(epi.homeActivities[kind]||0)+1;
    const id=state.house.spouse, name=spouseName();
    const lines=kind==='coffee'?{
      tea:'Tea pours coffee and asks what Ultima wants the next ordinary morning to feel like.',mai:'Mai takes her coffee to the balcony rail. “No tournament talk until the cups are empty.”',serenity:'Serenity warms both hands around her mug. “I like mornings where nobody needs rescuing.”',ishizu:'Ishizu leaves the Necklace covered and asks Ultima what he hopes for today.',rebecca:'Rebecca has made a small chart for the coffee beans, then agrees to ignore it for the morning.',vivian:'Vivian sets aside the bracket notes and shares the balcony’s first quiet light.',darkMagicianGirl:'Dark Magician Girl admits she practiced making coffee without magic and asks Ultima to try it.'
    }:{
      tea:'Tea spars lightly, then reminds Ultima that stopping before either gets hurt is part of trusting each other.',mai:'Mai turns the yard sparring into a sharp, playful contest. “Good footwork. Don’t expect me to go easy next time.”',serenity:'Serenity practices a careful guard and laughs when Ultima praises her progress. “I’m stronger when I get to learn at my own pace.”',ishizu:'Ishizu practices reading feints without consulting the Necklace. “My own judgment deserves a turn, too.”',rebecca:'Rebecca calls the sparring session a controlled experiment, then promptly forgets to keep score.',vivian:'Vivian treats the practice like a championship until she catches herself and asks for one round just for fun.',darkMagicianGirl:'Dark Magician Girl’s harmless sparks light the practice yard. She asks Ultima to teach her a move that needs no spell.'
    };
    const line=id?(lines[id]||`${name} shares a quiet ${kind==='coffee'?'coffee on the balcony':'sparring session in the yard'} with Ultima.`):`Ultima ${kind==='coffee'?'shares a quiet morning coffee on the balcony':'practices a few careful rounds in the yard'} and enjoys the Harbor House in the calm after the saga.`;
    save(); updateHud();
    openModal(`<div class="modal-head"><div><div class="modal-kicker">THE ISLES REMEMBER • HARBOR HOUSE • REPEATABLE</div><h2>${kind==='coffee'?'Morning Coffee':'Yard Sparring'}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(name?[name,'Ultima']:['Ultima'],name||'Ultima',name?[[name,line],['Ultima','I’m glad we have time for this.']]:null,line)}<div class="story-beat"><p class="dialogue-copy">${esc(line)}</p></div><div class="modal-footer"><span class="footer-note">SHARED HOME ACTIVITIES • ${Object.values(epi.homeActivities).reduce((a,n)=>a+n,0)} • THIS ACTIVITY ${epi.homeActivities[kind]} TIMES</span><button class="primary-button" data-open-house>BACK TO HARBOR HOUSE</button></div>`, 'wide');
  }
  function openPostgameDate(spot) {
    const id=state.house.spouse, lines=POSTGAME_DATE_LINES[id];
    if (!state.house.owned || !id || !lines?.[spot]) return;
    const epi=state.epilogue||(state.epilogue={forgiven:{},homeActivities:{},dates:{},mentorLesson:null,monument:false});
    const count=(epi.dates[spot]||0)+1; epi.dates[spot]=count; save(); updateHud();
    const name=spouseName(), line=lines[spot];
    openModal(`<div class="modal-head"><div><div class="modal-kicker">THE ISLES REMEMBER • REPEATABLE DATE • CRESCENT HARBOR</div><h2>${spot==='lanternWalk'?'Lantern Garden':spot==='moonlitPier'?'Moonlit Pier':'Starlight Overlook'}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml([name,'Ultima'],name,[[name,line],['Ultima','I want to remember this ordinary evening.']],line)}<div class="story-beat"><p class="dialogue-copy">${esc(line)}</p></div><div class="modal-footer"><span class="footer-note">${name.toUpperCase()} • DATE ${count} AT THIS LOCATION • SAVED TO EPILOGUE</span><button class="primary-button" data-open-house>BACK TO HARBOR HOUSE</button></div>`, 'wide romance-modal');
  }
  const LEGENDS_ROUNDS = [
    {id:'joey',name:'Joey Wheeler',title:'Open Qualifier • Joey Wheeler',theme:'warrior',passive:{name:'Brooklyn Grit',type:'atk',value:100,desc:'All monsters gain +100 ATK.'}},
    {id:'pegasus',name:'Maximillion Pegasus',title:'Round of 16 • The Toon Creator',theme:'toon',passive:{name:'Toon World',type:'draw',value:1,desc:'Draws 1 extra card at duel start.'}},
    {id:'yugi',name:'Yugi Muto',title:'Quarterfinal • The Friend Who Started It All',theme:'magic',passive:{name:'Heart of the Cards',type:'draw',value:1,desc:'Draws 1 extra card at duel start.'}},
    {id:'kaiba',name:'Seto Kaiba',title:'Semifinal • The World Champion',theme:'dragon',passive:{name:'Blue-Eyes Command',type:'atk',value:350,desc:'All monsters gain +350 ATK.'}},
    {id:'mai',name:'Mai Valentine',title:'Championship Final • The Independent Duelist',theme:'wind',passive:{name:'Harpie Tempest',type:'energy',value:1,desc:'Gains +1 energy every turn.'}},
    {id:'pharaoh',name:'The Manifested Pharaoh',title:'Grand Final • Memory at Full Strength',theme:'crown',passive:{name:'Millennium Heart',type:'lp',value:1800,desc:'Starts with +1800 LP and +300 ATK.'}}
  ];
  function openLegendsExhibition(replay=false) {
    const ep=state.epilogue||(state.epilogue={forgiven:{},homeActivities:{},dates:{},mentorLesson:null,monument:false});
    if (!state.story.dawnOfTheDuel) {toast('The Starfall Legends Exhibition unlocks after the saga finale.');return;}
    if(ep.legendsWon&&!replay){openLegendsExhibition(true);return;}
    if(replay&&ep.legendsReplayRound===undefined)ep.legendsReplayRound=0;
    const round=Math.max(0,Math.min(5,Number(replay?ep.legendsReplayRound:ep.legendsRound)||0));
    const opponent=LEGENDS_ROUNDS[round];
    const path=LEGENDS_ROUNDS.map((r,i)=>`<div class="side-item ${i<round?'done':i===round?'current':''}"><span>${i<round?'✓':i===round?'▶':'○'}</span><div><b>${esc(TOURNAMENT_STAGES[i]||'Grand Final')} • ${esc(r.name)}</b><small>${i===round?'Upcoming opponent • '+esc(r.passive.desc):i<round?'Defeated • prize saved':'Upcoming round'}</small></div></div>`).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">POST-GAME • STARFALL LEGENDS EXHIBITION • ${replay?'REPLAY • ':''}ROUND ${round+1}/6</div><h2>${esc(opponent.title)}</h2><p class="modal-sub">Six-round saved gauntlet: Joey, Pegasus, Yugi, Kaiba, Mai, and a manifested Pharaoh spirit deck at full strength.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="side-grid">${path}</div><div class="story-beat"><p class="dialogue-copy">${round===0?'Joey opens the arena gauntlet with his usual grin. “No way I’m letting you skip the qualifiers, pal!”':round===1?'Pegasus watches from the Round of 16. “A champion must first prove that the road itself cannot surprise him.”':round===2?'Yugi meets Ultima in the quarterfinal. “Whatever happens, I’m glad we get one more duel as friends.”':round===3?'Kaiba’s helicopter settles beyond the arena. “You survived the Pharaoh. Let’s see whether you can handle the future.”':round===4?'Mai steps into the championship lights. “I’m not here to be anyone’s warm-up. Make me earn this round.”':'The Millennium keepsakes glow. A manifested Pharaoh spirit takes form, carrying the memory deck at full strength. This is a duel, not a Shadow Game: no soul or story is at stake.'}</p></div><div class="duel-stakes"><b>Round reward:</b> escalating Duel Coins, rare foil cards from quarterfinal onward, and a golden Harbor House trophy. <b>Progress:</b> ${round}/6 wins saved. A loss leaves the current round ready to retry.</div><div class="choice-grid"><button class="choice-button good" data-legends-round="${round}" data-tactic="clean" data-replay="${replay?'1':'0'}"><b>DUEL CLEAN • ${esc(opponent.name.toUpperCase())}</b><small>Honor the rules; the crowd and character memory logs remember it.</small></button><button class="choice-button bad" data-legends-round="${round}" data-tactic="shadow" data-replay="${replay?'1':'0'}"><b>USE MILLENNIUM SHADOW SURGE</b><small>${replay?'Replay only; no new memory or reputation changes.':'+450 ATK and +1 energy; −2 Reputation and −1 Morality. The choice stays in the Journal.'}</small></button></div>`, 'wide');
  }
  function startLegendsRound(round,tactic='clean',replay=false) {
    const ep=state.epilogue;
    if (!ep || (ep.legendsWon&&!replay) || Number(replay?ep.legendsReplayRound||0:ep.legendsRound||0)!==round) return;
    const r=LEGENDS_ROUNDS[round]; if(!r)return;
    ep.legendsShadowRounds=ep.legendsShadowRounds||[];
    if(tactic==='shadow'&&!replay&&!ep.legendsShadowRounds.includes(round)){ep.legendsShadowRounds.push(round);state.reputation-=2;state.morality-=1;state.darkSurgeUses=(state.darkSurgeUses||0)+1;state.majorChoices[`Starfall Legends • ${TOURNAMENT_STAGES[round]||'Grand Final'}`]='bad';}
    save();updateHud();
    const npc={...r,art:['♟','♛','♟','♜','♠','△'][round],color:'#edc976',quote:`${r.title} • Starfall Legends Exhibition`};
    launchDuel(npc,{context:{type:'legends',round,tactic,replay}});
  }
  function showLegendsIntermission(round,notes,clean,replay=false){
    const next=LEGENDS_ROUNDS[round+1],partner=tournamentPartnerName();
    openModal(`<div class="modal-head"><div><div class="modal-kicker">INTERMISSION • STARFALL LEGENDS • ROUND ${round+1}/6 CLEARED${replay?' • REPLAY':''}</div><h2>The Harbor Between Legends</h2><p class="modal-sub">Progress and prizes are saved. The next round waits at the arena whenever Ultima is ready.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="story-beat"><p class="dialogue-copy">${clean?'The Crescent Harbor crowd applauds a match played without shadow power.':'The arena crowd is divided: some admire Ultima’s force; others are uneasy about what the Shadow Surge cost.'}</p>${notes?`<p class="consent-note">${esc(notes)}</p>`:''}</div><div class="duel-actions">${state.house.owned?'<button class="secondary-button" data-open-house>REST AT HARBOR HOUSE</button>':''}<button class="secondary-button" data-legends-advice>ASK YUGI FOR TACTICAL ADVICE</button>${partner?`<button class="secondary-button" data-legends-partner>${esc(partner.toUpperCase())} • PRE-MATCH MOMENT</button>`:''}</div><div class="house-panel"><b>NEXT UP:</b> ${esc(TOURNAMENT_STAGES[round+1]||'Grand Final')} • ${esc(next?.name||'Manifested Pharaoh')} • progressively scaled deck and Life Points.<div class="duel-actions"><button class="primary-button" ${replay?'data-legends-continue-replay':'data-legends-start'}>VIEW BRACKET & CONTINUE</button></div></div><div class="modal-footer"><span class="footer-note">${round+1}/6 WINS • SAVE COMPLETE</span><button class="secondary-button" data-close>COME BACK LATER</button></div>`, 'wide');
  }
  function showLegendsAdvice(){
    const round=state.epilogue?.legendsReplayRound!==undefined&&state.epilogue?.legendsWon?state.epilogue.legendsReplayRound:state.epilogue?.legendsRound||0;
    const next=LEGENDS_ROUNDS[Math.min(5,round)];
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL LEGENDS • YUGI’S ADVICE</div><h2>One match at a time</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(['Yugi Muto','Ultima'],'Yugi Muto',[['Yugi Muto',`“${next?.name||'The next rival'} has a ${next?.passive?.name||'steady'} strategy. Stay patient, keep a response for their strongest turn, and remember why we’re here: to enjoy a duel, not become its cost.”`]],'A quiet word before the next match.') }<div class="duel-actions"><button class="primary-button" ${state.epilogue?.legendsWon?'data-legends-continue-replay':'data-legends-start'}>BACK TO THE EXHIBITION</button></div>`, 'small');
  }
  function finishLegendsRound(ctx,won) {
    const ep=state.epilogue;
    const round=ctx.round;
    if(!ep || Number(ctx.replay?ep.legendsReplayRound||0:ep.legendsRound||0)!==round || (ep.legendsWon&&!ctx.replay))return;
    if(!won){save();updateHud();showDuelResult(false,'Exhibition round remains open','No entry fee is charged. Earlier wins, prizes, and the current round are saved. The arena is ready when Ultima wants another attempt.',`<button class="primary-button" ${ctx.replay?'data-legends-replay':'data-legends-start'}>REVIEW BRACKET & RETRY</button><button class="secondary-button" data-close>LATER</button>`);return;}
    if(ctx.replay){ep.legendsReplayRound=round===5?0:round+1;save();updateHud();showDuelResult(true,`${LEGENDS_ROUNDS[round].name} • Replay`, 'Completed bracket replay. Original rewards and memory choices are unchanged.', `<button class="primary-button" ${round===5?'data-open-house':'data-legends-continue-replay'}>${round===5?'RETURN HOME':'CONTINUE REPLAY'}</button>`);return;}
    const cards=[undefined,undefined,24,25,35,31], coins=[180,260,360,480,620,900];
    state.money+=coins[round];
    const card=cards[round]; if(card!==undefined&&cardPool[card]){if(!state.cards.includes(card))state.cards.push(card);state.foilCards=state.foilCards||[];if(!state.foilCards.includes(card))state.foilCards.push(card);}
    if(round>=2)state.chips+=1;
    const trophy={name:`Legends Exhibition • ${LEGENDS_ROUNDS[round].name}`,glyph:'🏆',note:`Golden trophy earned in Starfall Legends Exhibition round ${round+1}.`};
    state.house.trophies.push(trophy);
    if(ctx.tactic==='clean')state.majorChoices[`Starfall Legends • ${TOURNAMENT_STAGES[round]||'Grand Final'}`]='good';
    ep.legendsRound=round+1;
    if(round===5){ep.legendsWon=true;ep.legendsWonAt=Date.now();}
    save();updateHud();
    const awarded=card===undefined?'':` • ${cardPool[card]?.name||'Rare foil'} (foil)`;
    const prizeText=`+${coins[round]} Duel Coins${awarded} • Golden trophy added to the Harbor House display.${round>=2?' • +1 Star Chip':''}`;
    if(round<5)showLegendsIntermission(round,prizeText,ctx.tactic==='clean');
    else showDuelResult(true,`${LEGENDS_ROUNDS[round].name} defeated`, `${prizeText} The Dawn Over Starfall Isles finale is ready once all three epilogue quests are complete.`, `<button class="primary-button" data-open-house>GO TO HARBOR HOUSE</button>`);
  }
  function openTrueFinale(replay=false) {
    const ep=state.epilogue;
    if(!ep?.legendsWon || !['echoesWronged','unsealedRemnant','duelistLegacy'].every(id=>state.story[id])) {toast('Complete all three epilogue quests and win the Legends Exhibition first.');return;}
    const wife=state.house.spouse;
    const candidates=[...HEROINE_PROFILES.map(h=>({id:h.id,score:state.heroineBonds[h.id]?.affinity||0})),...PARTNER_IDS.map(id=>({id,score:(state.relationships[id]?.affection||0)*20}))].sort((a,b)=>b.score-a.score);
    const partnerId=wife||(candidates[0]?.score>0?candidates[0].id:null);
    const name=partnerId?(partnerInfo(partnerId)?.name||heroineById(partnerId)?.name):null;
    const partnerLine=partnerId?(wife?wifeFinaleVoice('sunset'):`${name} joins Ultima and Yugi at sunrise. “I’m glad you chose to share this morning with me,” ${name} says. “Whatever the horizon holds, we’ll meet it as ourselves.”`):'No partner is chosen yet. Yugi stands beside Ultima at the capsule. “Family can be the people who kept showing up,” he says. “You never have to face the horizon alone.”';
    ep.trueFinaleSeen=true;ep.trueFinaleReplays=(ep.trueFinaleReplays||0)+(replay?1:0);save();updateHud();
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SECRET TRUE FINALE • ${replay?'REPLAY • ':''}POST-CREDITS</div><h2>Dawn Over Starfall Isles</h2><p class="modal-sub">Crescent Harbor balcony • first light</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(['Ultima','Yugi Muto',...(name?[name]:[])],name||'Yugi Muto',[['Yugi Muto','“We brought a lot home. Not all of it was easy to carry.”'],...(name?[[name,partnerLine]]:[]),['Ultima','“The scars stay. So do the people who helped us live with them.”']], 'A quiet, post-credits morning after the last exhibition.')}
      <div class="story-beat"><div class="story-speaker"><span class="story-glyph">☀</span><div><small>THE ISLES REMEMBER</small><b>Trophies and sealed keepsakes</b></div></div><div class="dialogue-copy story-text"><p>At sunrise, Ultima, Yugi, and ${esc(name||'the friends who became family')} gather on the Harbor House balcony. The Starfall Legends trophies catch the first gold light. Beside them lie sealed Millennium keepsakes: safely wrapped, powerless, and no longer asked to carry anyone’s future.</p><p>Yugi turns one trophy in his hands. “We kept winning, but that wasn’t what brought us through. We lost things. We made choices we still have to answer for.”</p><p>${esc(name?partnerLine:'Ultima looks toward the harbor. Yugi stays beside him, quiet and unafraid.')}</p><p>Ultima places the final keepsake in the time capsule. “The scars are part of the story. They don’t get to write the rest of it for us.” Together, they close the capsule and set it into the balcony’s small harbor stone, where it will be opened by someone who has not been born yet.</p><p>Far beyond the sea, a line of unfamiliar lights glimmers across a new horizon. Yugi notices it and smiles. “Not today,” he says. “Today, we watch the sun come up.” The lights remain—just long enough to promise another story.</p></div></div><div class="modal-footer"><span class="footer-note">THE ISLES REMEMBER • ${state.epilogue?.monument?'MONUMENT RAISED':'EPILOGUE IN PROGRESS'} • ${esc(name||'YUGI MUTO')} AT YOUR SIDE</span><button class="secondary-button" data-close>KEEP THE MORNING</button></div>`, 'wide story-modal');
  }
  function openOverlookProposal() {
    const eligible = HEROINE_PROFILES.filter(h => (state.heroineBonds[h.id]?.affinity || 0) >= 100 && state.heroineBonds[h.id]?.questDone);
    if (!state.inventory.promiseRing || !villaReady() || !eligible.length || state.house.spouse) {
      openHouse('The Promise Ring is not ready yet. A heroine needs 100 Affinity and her completed personal quest, and the villa needs its Relic Gallery, Trophy Shelf, and Coastal Overlook Bench.');
      return;
    }
    const cards = eligible.map(h => `<button class="choice-button good" data-overlook-vows="${h.id}"><b>PROPOSE TO ${esc(h.name.toUpperCase())}</b>A sunset proposal and wedding at the Crescent Harbor overlook. Locks in this marriage route.<small>100 Affinity • personal quest complete • consensual.</small></button>`).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR OVERLOOK • 3D SUNSET CUTSCENE • PERMANENT CHOICE</div><h2>The Promise Ring</h2><p class="modal-sub">The sea turns gold at the overlook. Choose whose hand Ultima will take; this marriage route will be remembered permanently.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([eligible[0].name,'Ultima'],eligible[0].name,eligible.map(h=>[h.name,PROPOSAL_CUTSCENES[h.id]]),'')}
      <div class="choice-grid">${cards}</div>`, 'wide romance-modal');
  }
  function beginOverlookCutscene(id) {
    const h = heroineById(id), b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!h || !b || b.affinity < 100 || !b.questDone || !state.inventory.promiseRing || state.house.spouse) return;
    window.Starfall3D?.playSunsetCutscene?.(id);
    state.house.proposalCutscene = true;
    save();
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SUNSET PROPOSAL • CRESCENT HARBOR OVERLOOK</div><h2>${esc(h.name)} says yes</h2><p class="modal-sub">The 3D harbor has turned to sunset at the coastal overlook.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([h.name,'Ultima'],h.name,[[h.name,PROPOSAL_CUTSCENES[h.id] || ''],['Ultima','I choose you, freely and for the whole road ahead.']],PROPOSAL_CUTSCENES[h.id])}
      <div class="story-beat"><div class="story-speaker"><span class="story-glyph">☀</span><div><small>${esc(h.name.toUpperCase())} & ULTIMA</small><b>The Promise Ring</b></div></div><p class="dialogue-copy">${esc(PROPOSAL_CUTSCENES[h.id] || '')}</p></div>
      <div class="duel-actions"><button class="primary-button" data-overlook-wedding="${id}">CONTINUE TO THE WEDDING VOWS</button></div>`, 'wide story-modal');
  }
  function completeOverlookWedding(id) {
    const h = heroineById(id), b = state.heroineBonds[id] || (state.heroineBonds[id] = freshHeroineBond());
    if (!h || !b || b.affinity < 100 || !b.questDone || !state.inventory.promiseRing || state.house.spouse) return;
    state.house.spouse = id;
    state.house.weddingCutscene = true;
    state.house.dailyGreetings[id] = WIFE_GREETINGS[id] || '';
    if (!state.relationships[id]) state.relationships[id] = relation();
    state.relationships[id].married = true;
    state.relationships[id].engaged = false;
    state.majorChoices[`Marriage • ${h.name}`] = 'promise-ring';
    save(); updateHud();
    const p = wifePassive();
    openHouse(`Wedding at the Crescent Harbor overlook: ${WEDDING_CUTSCENES[id] || ''} ${h.name} now lives at the Harbor House. ${p ? `Partner Relic passive unlocked: ${p.name} — ${p.desc}` : ''} She will greet Ultima at home and cheer during Circuit tournaments.`);
  }

  // ---------------------------------------------------------------------------
  // Relationships, dates, gifts, private scenes, marriage, incarnation, family
  // ---------------------------------------------------------------------------
  function openRelationship(id, note='') {
    const p = partnerInfo(id), r = state.relationships[id], npc = npcById(id);
    if (!p || !r) return;
    const choices = [['honest','Be open and sincere'],['shared','Talk about what you enjoy together'],['flirt','Offer a respectful, warm compliment']].filter(([key])=>!r.choices[key]);
    const conv = choices.length
      ? `<div class="action-row"><div class="action-copy"><b>Talk honestly</b><small>Each conversation choice raises affection by 1 once. Affection: ${r.affection}/5.</small></div><div class="romance-options row" style="margin:0">${choices.map(([key,label])=>`<button class="secondary-button" data-romance-choice="${id}" data-choice="${key}">${label}</button>`).join('')}</div></div>`
      : `<p class="consent-note">You have shared all three first conversations. Gifts, dates, and time together can still deepen the bond.</p>`;
    const giftItems = Object.entries(state.inventory.gifts).filter(([,count])=>count>0);
    const gifts = giftItems.length
      ? `<div class="gift-list">${giftItems.map(([gid,count])=>{const g=GIFTS[gid];return `<button class="gift-chip" data-give-gift="${id}" data-gift="${gid}">${g.glyph} GIVE ${esc(g.name.toUpperCase())} ×${count}</button>`}).join('')}</div>`
      : `<p class="modal-sub">You have no gifts yet. Ivy sells Harbor Bloom, Moonlit Quill, Gravekeeper Lily, and Starlight Charm for duel coins.</p>`;
    const statusTags = [
      `<span class="tag gold">AFFECTION ${r.affection}/5</span>`,
      r.dated?`<span class="tag teal">DATED</span>`:`<span class="tag">DATE AT 2♥</span>`,
      r.sceneSeen?`<span class="tag rose" style="color:#f0b7c1;border-color:rgba(230,160,173,.4)">PRIVATE MOMENT 4/4</span>`:`<span class="tag">PRIVATE MOMENT AT 4♥</span>`,
      r.engaged?`<span class="tag gold">ENGAGED</span>`:'',
      r.married?`<span class="tag teal">MARRIED${r.incarnated?' • CORPOREAL':(p.id!=='mira'?' • SPIRIT':'')}</span>`:'',
      r.children.length?`<span class="tag violet">FAMILY: ${esc(r.children.join(' + '))}</span>`:'',
      `<span class="tag ${state.inventory.ring?'gold':''}">RING ${state.inventory.ring>0?'READY':'NOT BOUGHT'}</span>`
    ].join('');
    let proposals = '';
    if (!r.engaged && !r.married) {
      const ready = r.affection >= 5 && r.sceneSeen;
      const hint = !ready ? `Proposal unlocks at 5♥ and a completed private moment (now ${r.affection}♥${r.sceneSeen?' • private moment complete':' • private moment not complete'}).` :
        state.inventory.ring < 1 ? 'Your heart is ready, but a wedding ring is required for the proposal. Ivy sells rings for 260 duel coins.' :
        'A wedding ring is ready. The proposal is a permanent major commitment.';
      proposals = `<div class="action-row"><div class="action-copy"><b>Propose ${r.married?'':''}</b><small>${hint}</small></div>${ready && state.inventory.ring>0 ? `<button class="primary-button" data-propose="${id}">PROPOSE TO ${p.name.toUpperCase()}</button>` : ''}</div>`;
    } else if (r.engaged && !r.married) {
      proposals = `<div class="action-row"><div class="action-copy"><b>${p.name==='mira'?'Plan the wedding':'Plan the wedding'}</b><small>${p.id==='mira'?'A small, consensual ceremony beside the harbor with friends and found family.':'A consensual ceremony beside the harbor with friends and found family. After the marriage, a separate Incarnation Quest can give this adult spirit a corporeal form if she freely chooses it.'}</small></div><button class="primary-button" data-wedding="${id}">${p.id==='mira'?'PLAN THE WEDDING':'PLAN THE WEDDING'}</button></div>`;
    } else {
      const room = state.house.owned && state.house.upgrades.includes('familyRoom');
      let familyNote;
      if (!state.house.owned) familyNote = 'Buy the harbor cottage so you have a shared home before planning a family.';
      else if (!room) familyNote = 'Upgrade the cottage with the Family Room before planning a family.';
      else if (r.children.length) familyNote = `Your family includes ${r.children.join(' and ')}. This chapter is saved permanently.`;
      else familyNote = `Married to ${p.name}. Choose a consensual, age-appropriate family path through adoption or mentorship. No pregnancy content.`;
      let incarnation = '';
      if (r.married && p.id !== 'mira' && !r.incarnated) {
        const trustOk = r.affection >= 5 && r.sceneSeen;
        const relicOk = relicCount() >= 1;
        const storyOk = !!state.story.yugi;
        const ready = trustOk && relicOk && storyOk;
        const hint = ready
          ? `Trust and story support are ready, and ${relicCount()} Millennium Item${relicCount()>1?'s':''} can witness the rite. ${p.name} freely chooses a corporeal form as an adult; the relic cannot control her. This permanent quest unlocks her corporeal incarnation.`
          : !trustOk ? `The Incarnation Quest requires 5♥ and a completed private moment (now ${r.affection}♥${r.sceneSeen?'':' • private moment not complete'}).`
          : !storyOk ? 'The Incarnation Quest needs story support: speak with Yugi near the harbor square.'
          : 'A Millennium Item is needed to witness the incarnation rite.';
        incarnation = `<div class="action-row"><div class="action-copy"><b>Incarnation Quest • ${p.name}’s corporeal form</b><small>${esc(hint)}</small></div>${ready?`<button class="primary-button" data-incarnation-quest="${id}">BEGIN INCARNATION QUEST</button>`:''}</div>`;
      }
      proposals = `${incarnation}<div class="action-row"><div class="action-copy"><b>Family planning</b><small>${esc(familyNote)}</small></div>${r.married && room && !r.children.length ? `<button class="primary-button" data-plan-family="${id}">PLAN A FAMILY WITH ${p.name.toUpperCase()}</button>` : ''}</div>`;
    }
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR • ${p.name.toUpperCase()} • ${p.ageLabel.toUpperCase()} • CONSENSUAL ROMANCE</div><h2>A moment with ${p.name}</h2><p class="modal-sub">Romance is independent for each partner, gradual, and always Ultima-led. Nothing here is graphic; stopping a private scene leaves it incomplete and revisitable.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([p.name, 'Ultima'], note ? 'Ultima' : p.name, [[p.name, p.intro], ['Ultima', note || '']], note || p.intro)}
       <div class="romance-layout"><div class="romance-art ${p.tone}"><span>${p.art}</span><small>${p.name} & ULTIMA</small></div><div>${note?`<p class="consent-note">${esc(note).replace(/\n/g,'<br>')}</p>`:`<p class="dialogue-copy">${esc(p.intro)}</p>`}<p class="dialogue-copy" style="min-height:0">${esc(partnerBanter(id))}</p><div class="romance-status">${statusTags}</div><div class="hearts">${'♥'.repeat(r.affection)}${'♡'.repeat(5-r.affection)}</div><p class="modal-sub">${esc(npcAwareness(npc))}</p>${heroineById(id)?`<button class="secondary-button" data-heroine-open="${id}">HER PERSONAL QUEST & HEART-TO-HEARTS • ${state.heroineBonds[id].affinity}/100</button>`:''}</div></div>
      ${storyCtaHtml(id)}
      <div class="action-list">
        <div class="action-row"><div class="action-copy"><b>Conversation</b><small>${choices.length?'Choose how Ultima responds. Each response is available once.':'All first conversations shared.'}</small></div>${choices.length?`<div class="romance-options row" style="margin:0">${choices.map(([key,label])=>`<button class="secondary-button" data-romance-choice="${id}" data-choice="${key}">${label}</button>`).join('')}</div>`:''}</div>
        <div class="action-row"><div class="action-copy"><b>Give a gift</b><small>Favored gifts and the Starlight Charm raise affection by 2; other gifts raise it by 1. Cap 5.</small></div></div>${gifts}
        <div class="action-row"><div class="action-copy"><b>Spend time together</b><small>${r.affection>=2?'Visit any of four date spots. First visits raise affection by 1. No time restrictions.':'Reach 2♥ to unlock dates. Affection is currently '+r.affection+'/5.'}</small></div>${r.affection>=2?`<button class="secondary-button" data-open-dates="${id}">CHOOSE A DATE SPOT</button>`:''}</div>
        ${r.sceneSeen?`<div class="action-row"><div class="action-copy"><b>Private scene complete</b><small>You can still spend quiet time together through dates and conversation.</small></div><span class="tag teal">4 / 4 BEATS SEEN</span></div>`:`<div class="action-row"><div class="action-copy"><b>Share a private moment</b><small>${r.affection>=4 && r.dated ? 'All four beats are non-graphic and shaped by Ultima’s replies. Stopping leaves the scene incomplete and revisitable.' : 'Unlocks at 4♥ after at least one date (now '+r.affection+'♥'+(r.dated?' • date shared':' • no date yet')+').'}</small></div>${r.affection>=4 && r.dated ? `<button class="primary-button" data-adult-scene="${id}">CONTINUE TO PRIVATE MOMENT</button>` : ''}</div>`}
        ${proposals}
        <div class="action-row"><div class="action-copy"><b>Duel ${p.name}</b><small>${npc.lock?`This partner’s trial requires Ultima’s ${DECKS[npc.lock].name}. `:''}${npc.passive.name}: ${npc.passive.desc} Winning pays duel coins and a card; rematches pay reduced coins.</small></div><button class="secondary-button" data-duel="${id}">${state.won[id]?'REMATCH':'CHALLENGE'} • ◈ ${npc.rewardMoney}</button></div>
      </div>
      <div class="modal-footer"><span class="footer-note">${p.name.toUpperCase()} ${p.ageLabel.toUpperCase()} • SHARED HOUSE ${state.house.owned?'OWNED (upgrades '+state.house.upgrades.length+'/4)':'NOT BOUGHT'} • RING ${state.inventory.ring}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'romance-modal wide');
  }
  function chooseRomance(id, key) {
    const r = state.relationships[id], p = partnerInfo(id), line = p?.lines[key];
    if (!r || !line || r.choices[key]) return;
    r.choices[key] = true; r.affection = Math.min(5, r.affection + 1);
    save(); updateHud(); openRelationship(id, line);
  }
  function giveGift(id, gid) {
    const r = state.relationships[id], g = GIFTS[gid], p = partnerInfo(id);
    if (!r || !g || !(state.inventory.gifts[gid] > 0)) return;
    state.inventory.gifts[gid]--;
    const loved = p.favorGift === gid || gid === 'charm';
    const gain = loved ? 2 : 1;
    const before = r.affection;
    r.affection = Math.min(5, r.affection + gain);
    save(); updateHud();
    const note = `${g.name} ${loved ? 'means a great deal to '+p.name : 'brings a warm smile from '+p.name}. Affection ${before} → ${r.affection}/5.`;
    if (state.heroineBonds[id]) state.heroineBonds[id].affinity = Math.min(100, state.heroineBonds[id].affinity + 2);
    save(); checkPromiseRing();
    openRelationship(id, note);
  }
  function openDatePicker(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r) return;
    if (r.affection < 2) { openRelationship(id, 'Affection 2 is needed before a date. Gifts and honest conversation can help.'); return; }
    const spots = DATE_SPOTS.map(s => {
      const been = r.datedSpots.includes(s.id);
      return `<article class="house-card ${been?'owned':''}"><b>${s.glyph} ${s.name}${been?' • VISITED':''}</b><small>${esc(s.desc)}</small><button class="primary-button" data-date-go="${id}" data-spot="${s.id}">TAKE ${p.name.toUpperCase()} • ${been?'REVISIT':'+1 ♥'}</button></article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">DATE SPOTS • NO TIME LIMITS • CONSENSUAL</div><h2>Where would ${p.name} like to go?</h2><p class="modal-sub">Any date spot can be visited at any time. A first visit to each spot raises affection by 1 (to the cap of 5).</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="house-grid">${spots}</div><div class="modal-footer"><span class="footer-note">AFFECTION ${r.affection}/5 • SPOTS VISITED ${r.datedSpots.length}/4</span><button class="secondary-button" data-relationship="${id}">BACK TO ${p.name.toUpperCase()}</button></div>`, 'wide');
  }
  function goOnDate(id, spotId) {
    const p = partnerInfo(id), r = state.relationships[id], spot = DATE_SPOTS.find(s => s.id === spotId);
    if (!p || !r || !spot) return;
    if (r.affection < 2) { openRelationship(id, 'Affection 2 is needed before a date.'); return; }
    const first = !r.datedSpots.includes(spotId);
    if (first) r.datedSpots.push(spotId);
    r.dated = true;
    const before = r.affection;
    if (first) r.affection = Math.min(5, r.affection + 1);
    save(); updateHud();
    const talk = (PARTNER_DATE_DIALOGUE[id]?.[spotId] || []).map(([who, line]) => `${who}: ${line}`).join('\n');
    const place = spot.name.toLowerCase().replace('moonlit pier','the moonlit pier').replace('lantern garden','the lantern garden').replace('ember café','the ember café').replace('tidepool terrace','the tidepool terrace');
    openRelationship(id, `${p.name} spends ${place} with Ultima. ${spot.desc} ${first?`Affection ${before} → ${r.affection}/5.`:'The place feels familiar now, and neither of you hurries away.'}${talk?`\n\n${talk}`:''}`);
  }
  function openDateSpot(spot) {
    const buttons = PARTNER_IDS.map(id => {
      const p = partnerInfo(id), r = state.relationships[id];
      const ok = r.affection >= 2;
      return `<button class="primary-button" data-date-from-spot="${id}" data-spot="${spot.id}" ${ok?'':'disabled'}>TAKE ${p.name.toUpperCase()}${ok?'':` • NEEDS 2♥ (NOW ${r.affection}♥)`}</button>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">DATE SPOT • VISIT ANY TIME • NO TIME-LOCKED QUESTS</div><h2>${spot.glyph} ${esc(spot.name)}</h2><p class="modal-sub">${esc(spot.desc)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><p class="consent-note">Invite a partner with at least 2 hearts. Dates are consensual, non-graphic, and independent for Mira, Whimsy, and Necrova. A first visit to each spot raises affection by 1.</p><div class="choice-grid">${buttons}</div><div class="duel-actions"><button class="secondary-button" data-close>STAY HERE</button></div>`, 'small');
  }
  function confirmAdultScene(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.dated || r.affection < 4 || r.sceneSeen) return;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">OPTIONAL PRIVATE MOMENT • ADULT CHARACTERS • NON-GRAPHIC</div><h2>Continue to a private scene?</h2><p class="modal-sub">${p.name} (${p.ageLabel}) and Ultima (25) are adults. This optional scene follows their consensual romantic intimacy through four on-screen, Ultima-led dialogue beats. Nothing is explicit or graphic. Ultima’s replies shape each beat, and either person can pause or stop at any time.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><p class="consent-note">Stopping does not mark the scene seen. It remains incomplete and revisitable later.</p><div class="duel-actions"><button class="secondary-button" data-close>NOT NOW</button><button class="primary-button" data-scene-consent="${id}">CONTINUE • NON-GRAPHIC</button></div>`, 'romance-modal');
  }
  function showPrivateScene(id, beat=0, route='', prev='') {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || r.affection < 4 || !r.dated) return;
    const beats = [
      {title:`A quiet evening with ${p.name}`, copy:`${p.name} takes Ultima’s hand beneath the lanterns. “I’ve wanted a quiet moment with you. Would you like to kiss me, or should we just talk? Either is lovely.”`, buttons:[['kiss','“I’d love to kiss you.”'],['talk','“Let’s stay close and talk.”'],['pause','“Let’s take this slowly.”'],['stop','End the evening here']]},
      {title:'Your words, your moment', copy:prev==='kiss'?`${p.name} smiles at Ultima’s answer. “I’m glad. Tell me what’s going through your mind—I want this to feel right for both of us.”`:prev==='talk'?`${p.name} listens, her presence warm beside Ultima. “I like being able to talk with you like this. What would you like me to know?”`:`${p.name} gives Ultima’s hand a reassuring squeeze. “We can take all the time we need. What would make you comfortable?”`, buttons:[['share','Tell her what this moment means to you'],['ask','Ask what she would enjoy'],['closer','Invite another gentle kiss'],['stop','End the evening here']]},
      {title:'A closeness you choose together', copy:prev==='ask'?`${p.name} answers honestly, then checks Ultima’s expression. “That sounds good to me too. Are you still comfortable?”`:prev==='closer'?`${p.name} meets Ultima halfway in a gentle kiss, then draws back with a warm smile. “Still good?”`:`${p.name} takes in Ultima’s words and replies with her own. They share a soft kiss, pausing to make sure they both feel happy and at ease.`, buttons:[['yes','“Yes. I’m happy here with you.”'],['laugh','Share a private joke and a smile'],['slow','“Let’s pause and enjoy the quiet.”'],['stop','End the evening here']]},
      {title:'The words you leave with', copy:prev==='slow'?`They settle side by side beneath the lanterns, trading a few more honest thoughts. ${p.name} rests her head against Ultima’s shoulder. “Thank you for making this feel like ours, at our pace.”`:`The two share another affectionate kiss and a lingering embrace, then talk softly about the little things that make them smile. ${p.name} squeezes Ultima’s hand. “I’m glad we chose this together.”`}
    ];
    const scene = beats[beat];
    const voice = (PARTNER_SCENE_VOICE[p.id] || [])[beat] || '';
    const sceneCopy = voice ? `${voice}\n\n${scene.copy}` : scene.copy;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CONSENSUAL ROMANCE • ${p.name.toUpperCase()} • ${beat+1}/4 • NON-GRAPHIC</div><h2>${esc(scene.title)}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${portraitHtml([p.name, 'Ultima'], p.name, [[p.name, voice || scene.copy], ['Ultima', '']], voice || scene.copy)}
      <div class="romance-art large ${p.tone}"><span>${p.art}</span><small>${p.name.toUpperCase()} & ULTIMA • ADULTS</small></div>
      <div class="scene-copy">${storyParagraphs(sceneCopy)}${beat<3?'<p class="consent-note">Choose Ultima’s reply. Either person can pause or stop at any time.</p>':'<p class="consent-note">The moment stays with them as a shared choice, with no pressure or expectation beyond it.</p>'}</div>
      ${scene.buttons?`<div class="romance-options">${scene.buttons.map(([key,label])=>`<button class="${key==='stop'?'secondary-button':'primary-button'}" data-scene-choice="${id}" data-beat="${beat}" data-route="${route}" data-choice="${key}">${label}</button>`).join('')}</div>`:`<button class="primary-button romance-primary" data-scene-finish="${id}">RETURN TO ${p.name.toUpperCase()}</button>`}`, 'romance-modal');
  }
  function chooseSceneBeat(id, beat, choice, route='') {
    if (choice === 'stop') {
      save(); updateHud();
      openRelationship(id, 'You both decide to pause there, content with the affection and trust you shared. The private scene remains incomplete and can be revisited whenever you choose.');
      return;
    }
    const nextRoute = route || choice;
    if (beat >= 2) showPrivateScene(id, 3, nextRoute, choice);
    else showPrivateScene(id, beat + 1, nextRoute, choice);
  }
  function finishPrivateScene(id) {
    const r = state.relationships[id];
    if (!r) return;
    r.sceneSeen = true;
    save(); updateHud();
    openRelationship(id, 'The private moment settles into a warm memory. You can still share dates, gifts, and quiet time together.');
  }
  function openProposal(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || r.engaged || r.married) return;
    if (r.affection < 5 || !r.sceneSeen) { openRelationship(id, 'A proposal needs 5 affection hearts and a completed private moment first.'); return; }
    if (state.inventory.ring < 1) { openRelationship(id, 'A wedding ring is required. Ivy sells one for 260 duel coins.'); return; }
    openModal(`<div class="modal-head"><div><div class="modal-kicker">PROPOSAL • ${p.name.toUpperCase()} • MAJOR • PERMANENT</div><h2>Ask ${p.name} to marry you?</h2><p class="modal-sub">${p.name} is ${p.ageLabel === '25' ? '25 and Ultima is 25' : 'an adult spirit and Ultima is 25'}. The proposal uses your wedding ring. ${p.name} can freely accept or decline, and the answer becomes a permanent part of this story.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="consent-note">${storyParagraphs(st.proposal || `Ultima takes out the ring. “${p.name}, I want a future where we choose each other openly—not because a card or relic says so, but because we both mean it. Will you marry me?” ${p.name} answers, “I want that too, if we keep choosing it every day.”`)}</div>
      <div class="duel-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-proposal-yes="${id}">ACCEPT THE PROPOSAL • PERMANENT</button></div>`, 'romance-modal');
  }
  function acceptProposal(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || r.engaged || r.married || state.inventory.ring < 1) return;
    state.inventory.ring--; r.engaged = true;
    state.majorChoices[`Proposal: ${p.name}`] = 'committed';
    save(); updateHud();
    openRelationship(id, `Ultima and ${p.name} are engaged. The ring settles on her hand, and the promise belongs to both of them. ${st.accepted || ''} The wedding can be planned whenever they are ready${p.id!=='mira'?', and her separate Incarnation Quest opens after the marriage':''}.`);
  }
  function openWedding(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.engaged || r.married) return;
    const spirit = p.id !== 'mira';
    const story = spirit
      ? `${p.name} is an adult spirit bound to Ultima’s deck. This wedding unites them in a ceremony both choose freely, with Yugi and found family beside the harbor. After the marriage, if ${p.name} chooses, the two can undertake her Incarnation Quest with a Millennium Item and Yugi’s support to give her a corporeal form. She remains entirely herself, cannot be controlled by any relic, and her personhood is hers—never a prize.`
      : 'A small harbor wedding beside the water, with Yugi, the island friends, and anyone else who has become family. Ultima and Mira exchange vows they wrote themselves. No one is required to attend, and the day belongs to the two of them.';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">WEDDING • ${p.name.toUpperCase()} • MAJOR • PERMANENT</div><h2>Plan the wedding</h2><p class="modal-sub">${esc(story)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${st.vows?`<div class="story-beat"><div class="story-speaker"><span class="story-glyph">♥</span><div><small>THE VOWS</small><b>${esc(p.name)} & Ultima</b></div></div>${storyParagraphs(st.vows)}</div>`:''}
      <p class="consent-note">Both parties are adults and both choose this freely. Completing the ceremony marks the marriage permanently in this save.${spirit ? ` ${p.name} marries in her spirit form; a separate Incarnation Quest becomes available afterward if she chooses to take a corporeal form.` : ''}</p>
      <div class="duel-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-wedding-yes="${id}">EXCHANGE VOWS & MARRY</button></div>`, 'romance-modal');
  }
  function completeWedding(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.engaged || r.married) return;
    r.married = true;
    state.majorChoices[`Wedding: ${p.name}`] = 'committed';
    save(); updateHud();
    const note = st.weddingScene || (p.id === 'mira'
      ? 'Ultima and Mira exchange vows beside the harbor as the evening lights come on. Friends cheer softly, and the two of them step into married life as equals.'
      : (p.id === 'whimsy'
        ? 'Ultima and Whimsy exchange vows beneath a swirl of warm ink-light. She laughs through her tears and remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.'
        : 'Ultima and Necrova speak their vows beneath the old stone arch, her voice steady and her choice her own. She remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.'));
    openRelationship(id, note);
  }
  function openIncarnationQuest(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.married || r.incarnated || p.id === 'mira') return;
    if (r.affection < 5 || !r.sceneSeen || !state.story.yugi || relicCount() < 1) {
      openRelationship(id, 'The Incarnation Quest requires 5♥, a completed private moment, Yugi’s support, and at least one Millennium Item.');
      return;
    }
    const carried = RELICS.filter(x => state.items[x.id]);
    openModal(`<div class="modal-head"><div><div class="modal-kicker">INCARNATION QUEST • ${p.name.toUpperCase()} • ADULT • CONSENSUAL • PERMANENT</div><h2>${p.name}’s corporeal incarnation</h2><p class="modal-sub">Trust and story support are in place. Ultima carries ${carried.length} Millennium Item${carried.length>1?'s':''} (${carried.map(x=>x.name).join(', ')}) and Yugi stands as witness. The relic’s power is offered, never imposed: it weaves a living, corporeal form for ${p.name} from her own will and the shape of her deck. She stays entirely herself, cannot be controlled by the Item, and chooses this freely as an adult.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${st.incarnationTalk?`<div class="story-beat">${storyParagraphs(st.incarnationTalk)}</div>`:''}
      <p class="consent-note">This is a non-graphic, consensual rite. ${p.name} may refuse or wait. Completing it marks her corporeal incarnation permanently in this save.</p>
      <div class="duel-actions"><button class="secondary-button" data-relationship="${id}">NOT YET • RETURN TO ${p.name.toUpperCase()}</button><button class="primary-button" data-incarnation-yes="${id}">COMPLETE THE RITE • PERMANENT</button></div>`, 'romance-modal');
  }
  function completeIncarnation(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.married || r.incarnated || p.id === 'mira') return;
    if (r.affection < 5 || !r.sceneSeen || !state.story.yugi || relicCount() < 1) return;
    r.incarnationQuest = true; r.incarnated = true;
    state.majorChoices[`Incarnation: ${p.name}`] = 'completed';
    save(); updateHud();
    const note = st.incarnationScene || (p.id === 'whimsy'
      ? 'The Bonded Incarnation Rite answers Whimsy’s choice. Light and ink gather into a warm, living form; she takes Ultima’s hands with a laugh of wonder, entirely herself. The Millennium Item witnesses her freedom rather than owning it.'
      : 'The Bonded Incarnation Rite answers Necrova’s choice. Grave-mist and gold light fold into a steady, living form; she takes Ultima’s hands and smiles in the same familiar voice, entirely herself. The relic witnesses her freedom rather than owning it.');
    toast(`${p.name} receives a corporeal form`);
    openRelationship(id, note);
  }
  function openFamilyPlan(id) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.married || r.children.length) return;
    if (!state.house.owned || !state.house.upgrades.includes('familyRoom')) { openRelationship(id, 'A shared home with a Family Room is needed before planning a family.'); return; }
    openModal(`<div class="modal-head"><div><div class="modal-kicker">FAMILY PLANNING • ${p.name.toUpperCase()} • AGE-APPROPRIATE • NON-PREGNANCY</div><h2>Build a family your way</h2><p class="modal-sub">Ultima and ${p.name} talk through the future. Children are welcomed through adoption or mentorship, never through pregnancy content or combat. Every option is consensual and can wait.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${st.familyTalk?`<div class="story-beat">${storyParagraphs(st.familyTalk)}</div>`:''}
      <div class="choice-grid"><button class="choice-button good" data-family-choice="${id}" data-family="adopt"><b>ADOPT A CHILD TOGETHER</b>Begin a careful adoption with trusted adult guardians and the child’s dignity at the center. Reward: a family chapter saved permanently.</button><button class="choice-button good" data-family-choice="${id}" data-family="mentor"><b>ADOPT & MENTOR A YOUNG DUELIST</b>Welcome an adopted child and also mentor a young duelist through supervised, age-appropriate lessons. Reward: a two-child mentorship family.</button></div>
      <div class="duel-actions"><button class="secondary-button" data-close>WAIT UNTIL LATER</button></div>`, 'small');
  }
  function acceptFamily(id, kind) {
    const p = partnerInfo(id), r = state.relationships[id], st = PARTNER_STORY[id] || {};
    if (!p || !r || !r.married || r.children.length || !state.house.owned || !state.house.upgrades.includes('familyRoom')) return;
    r.children = kind === 'adopt' ? ['their adopted child'] : ['their adopted child', 'their mentored young duelist'];
    r.familyPlan = kind;
    state.majorChoices[`Family: ${p.name}`] = kind;
    save(); updateHud();
    openRelationship(id, kind === 'adopt'
      ? (st.adoptNote || `Ultima and ${p.name} begin the careful adoption process with trusted adult guardians, keeping the child’s dignity and pace at the center. The harbor cottage has a Family Room ready.`)
      : (st.mentorNote || `Ultima and ${p.name} begin the adoption process and also welcome a young duelist into a supervised, age-appropriate mentorship. The Family Room is warm and ready.`));
  }
  // ---------------------------------------------------------------------------
  // Shop helpers, deck selection, recovery
  // ---------------------------------------------------------------------------
  function buyCard(id, price) {
    if (state.ownedShop[id] || state.cards.includes(id)) return;
    if (state.money < price) { toast('Not enough duel coins for that card'); return; }
    state.money -= price; state.ownedShop[id] = true;
    if (!state.cards.includes(id)) state.cards.push(id);
    state.shopBuys++; save(); updateHud(); toast(`${cardPool[id].name} added to your collection`); showShop();
  }
  function buyGift(id, price) {
    if (!GIFTS[id]) return;
    if (state.money < price) { toast('Not enough duel coins for that gift'); return; }
    state.money -= price; state.inventory.gifts[id] = (state.inventory.gifts[id] || 0) + 1;
    state.shopBuys++; save(); updateHud(); toast(`${GIFTS[id].name} bought`); showShop();
  }
  function buyRing(price) {
    if (state.inventory.ring > 0) return;
    if (state.money < price) { toast('Not enough duel coins for the wedding ring'); return; }
    state.money -= price; state.inventory.ring = 1; state.shopBuys++;
    save(); updateHud(); toast('Wedding ring bought — a proposal is now possible with a ready partner'); showShop();
  }
  function recoverDeck() {
    if (!state.deckSealed || state.money < 200) { if (state.money < 200) toast('Recovering the deck costs 200 duel coins'); return; }
    state.money -= 200; state.deckSealed = false;
    if (state.deck === 'reserve') state.deck = 'grave';
    save(); updateHud(); toast('Your advanced decks are restored'); showShop();
  }
  function selectDeck(theme) {
    if (state.deckSealed) return;
    if (!['grave','toon'].includes(theme)) return;
    state.deck = theme; save(); updateHud(); showCollection();
  }
  function markRelicTalk(itemId, tone) {
    if (!state.items[itemId] || !relicById(itemId)?.replies[tone]) return;
    state.relicTalks[itemId] = tone; save(); showRelicVoice(itemId);
  }

  // ---------------------------------------------------------------------------
  // Tournaments
  // ---------------------------------------------------------------------------
  const TOURNAMENT_STAGES=['Open Qualifier','Round of 16','Quarterfinal','Semifinal','Championship Final','Grand Final'];
  function tournamentPartner(){
    if(state.house.spouse)return state.house.spouse;
    const heroine=HEROINE_PROFILES.reduce((best,h)=>(state.heroineBonds[h.id]?.affinity||0)>(state.heroineBonds[best?.id]?.affinity||0)?h:best,null);
    if(heroine&&(state.heroineBonds[heroine.id]?.affinity||0)>0)return heroine.id;
    return PARTNER_IDS.reduce((best,id)=>(state.relationships[id]?.affection||0)>(state.relationships[best] ?.affection||0)?id:best,null);
  }
  function tournamentPartnerName(){const id=tournamentPartner();return id?(partnerInfo(id)?.name||heroineById(id)?.name||id):'';}
  function ensureTournamentRecords(){
    if(!state.tournaments||typeof state.tournaments!=='object')state.tournaments={};
    for(const id of Object.keys(TOURNAMENTS)){
      const old=state.tournaments[id]||{};
      state.tournaments[id]={wins:0,champion:false,roundsCleared:0,history:[],...old};
      if(!Array.isArray(state.tournaments[id].history))state.tournaments[id].history=[];
    }
  }
  function roundOpponentName(def,index){return def.rounds[index]?.name||'Unknown Duelist';}
  function showTournamentBracket(id){
    ensureTournamentRecords();
    const def=TOURNAMENTS[id], active=state.activeTournament?.id===id?state.activeTournament:null;
    if(!def)return showTournamentHub();
    const current=active?active.round:0, cleared=active?.defeated||[];
    const path=def.rounds.map((r,i)=>`<div class="side-item ${i<current?'done':i===current&&active?'current':''}"><span>${i<current?'✓':i===current?'▶':'○'}</span><div><b>${TOURNAMENT_STAGES[i]||`Round ${i+1}`} • ${esc(r.name)}</b>${i<current?'Defeated and recorded in the bracket.':i===current?'Next opponent • '+esc(r.passive?.name||'standard strategy'):'Upcoming opponent • progressively stronger deck and stakes.'}<small>Potential round purse ◈ ${coinBonus(r.rewardMoney||50)}${i===def.rounds.length-1?` • championship prize ${coinBonus(def.prizeMoney)}◈ +${def.prizeChips}✦`:''}</small></div></div>`).join('');
    const record=state.tournaments[id];
    const memoryNote=state.reputation<0?'The crowd remembers Ultima’s colder bargains; finalists are wary, while ruthless rivals show respect.':state.reputation>0?'The crowd remembers the times Ultima paid a real cost to protect people.':'The crowd is waiting to see what kind of champion Ultima will be.';
    const actions=active
      ? `<div class="duel-actions"><button class="secondary-button" data-tournament-advice="${id}">ASK YUGI FOR TACTICAL ADVICE</button>${state.house.owned?'<button class="secondary-button" data-tournament-rest>REST AT HARBOR HOUSE</button>':''}${tournamentPartner()?`<button class="secondary-button" data-tournament-partner>${esc(tournamentPartnerName().toUpperCase())} • PRE-MATCH MOMENT</button>`:''}</div><div class="choice-grid"><button class="choice-button good" data-tournament-play="${id}" data-tactic="clean"><b>DUEL CLEAN • ${TOURNAMENT_STAGES[current]||'ROUND'}</b><small>No shadow advantage. Memory logs record an honorable match.</small></button><button class="choice-button bad" data-tournament-play="${id}" data-tactic="shadow"><b>USE MILLENNIUM SHADOW SURGE</b><small>Gain a strong combat advantage this round, but take a permanent dark reputation hit; rivals and friends will remember it.</small></button></div>`
      : `<div class="duel-actions"><button class="primary-button" data-tournament-enter="${id}" ${active?'disabled':''}>${record.champion?'REPLAY BRACKET • '+def.entryChips+' ✦':'ENTER • '+def.entryChips+' ✦'}</button><button class="secondary-button" data-open-tournaments>BACK TO TOURNAMENTS</button></div>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">INTERACTIVE BRACKET • ${esc(def.short)} • ${active?`ROUND ${current+1}/${def.rounds.length}`:record.champion?`CHAMPION ×${record.wins}`:'NOT ENTERED'}</div><h2>${esc(def.name)} • Tournament Path</h2><p class="modal-sub">${esc(memoryNote)} Progress is saved after every match. ${active?'You can leave this screen and return without losing your current round.':''}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="side-grid">${path}</div><div class="house-panel"><h3 class="journal-section-title">YOUR BRACKET RECORD</h3><p class="modal-sub">${active?`${cleared.length} opponent${cleared.length===1?'':'s'} defeated: ${cleared.length?cleared.map(esc).join(' • '):'none yet'} • Current: ${esc(roundOpponentName(def,current))}`:`${record.roundsCleared||0} recorded round wins • ${record.history.length} completed run${record.history.length===1?'':'s'}`}</p><div class="prize-line"><span class="tag gold">ENTRY ${def.entryChips} ✦</span><span class="tag teal">CHAMPION +${def.prizeChips} ✦</span><span class="tag">◈ ${def.prizeMoney}+ escalating round purses</span><span class="tag violet">${esc(cardPool[def.prizeCard]?.name||'Rare foil')}</span></div></div>${actions}<div class="modal-footer"><span class="footer-note">${active?'SAVED BETWEEN ROUNDS':'DEFEATED RIVALS AND STAKES SHOWN BEFORE EVERY MATCH'} • STAR CHIPS ${state.chips}</span><button class="secondary-button" data-open-tournaments>TOURNAMENT HUB</button></div>`, 'wide');
  }
  function tournamentIntermission(id,prizeNotes=[]){
    const def=TOURNAMENTS[id],active=state.activeTournament;
    if(!def||!active||active.id!==id)return;
    const next=def.rounds[active.round];
    const clean=active.lastTactic!=='shadow';
    const pName=tournamentPartnerName();
    const spouseLine=pName?(clean?`${pName} smiles from the rail: “That was hard, honest play. Take a breath. I’m proud of you.”`:`${pName} touches Ultima’s arm. “I saw the power you reached for. I’m still here, but don’t pretend it cost nothing.”`):'';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">INTERMISSION • ${esc(def.short)} • ROUND ${active.round}/${def.rounds.length}</div><h2>The Harbor Between Rounds</h2><p class="modal-sub">Your win is saved. Rest, ask Yugi for advice, or take a moment with your partner before the next match.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="story-beat"><p class="dialogue-copy">${clean?'The crowd applauds the way Ultima kept the match within the rules.':'The crowd is quieter after the shadow surge. Some rivals look impressed; others keep their distance.'} ${esc(spouseLine)}</p>${prizeNotes.length?`<p class="consent-note">${esc(prizeNotes.join(' '))}</p>`:''}</div><div class="duel-actions"><button class="secondary-button" data-tournament-advice="${id}">YUGI • TACTICAL ADVICE</button>${state.house.owned?'<button class="secondary-button" data-tournament-rest>REST AT HARBOR HOUSE</button>':''}${tournamentPartner()?`<button class="secondary-button" data-tournament-partner>${esc(pName.toUpperCase())} • ENCOURAGEMENT</button>`:''}</div><div class="house-panel"><b>NEXT UP:</b> ${esc(TOURNAMENT_STAGES[active.round]||'Final Round')} • ${esc(next?.name||'Champion')} • ${esc(next?.passive?.desc||'No passive')}<div class="duel-actions"><button class="primary-button" data-bracket-open="${id}">VIEW BRACKET & CHOOSE NEXT MATCH</button></div></div><div class="modal-footer"><span class="footer-note">ROUND ${active.round}/${def.rounds.length} CLEARED • SAVE COMPLETE</span><button class="secondary-button" data-close>REST HERE FOR NOW</button></div>`, 'wide');
  }
  function showTournamentHub(note='') {
    ensureTournamentRecords();
    const active = state.activeTournament;
    const cards = Object.values(TOURNAMENTS).filter(def=>!def.unlock||def.unlock()).map(def => {
      const record = state.tournaments[def.id];
      const isActive = active && active.id === def.id;
      const bracket = def.rounds.map((r,i) => {
        const cls = record.champion || (isActive && i < active.round) ? 'done' : (isActive && i === active.round ? 'current' : '');
        return `<span class="${cls}">${esc(TOURNAMENT_STAGES[i]||`ROUND ${i+1}`)} • ${esc(r.name)}</span>${i<def.rounds.length-1?'<em>›</em>':''}`;
      }).join('');
      const action = isActive
        ? `<button class="primary-button" data-bracket-open="${def.id}">OPEN BRACKET • ROUND ${active.round+1}</button>`
        : `<button class="primary-button" data-bracket-open="${def.id}">VIEW INTERACTIVE BRACKET</button>${active?'':`<button class="secondary-button" data-tournament-enter="${def.id}">${record.champion?'REPLAY':'ENTER'} • ${def.entryChips} ✦</button>`}`;
      return `<article class="tournament-card ${record.champion?'champion':''}"><div class="tournament-top"><div><h3>${esc(def.name)}</h3><p>${esc(def.desc)}</p></div><div>${record.champion?`<span class="tag gold">CHAMPION ×${record.wins}</span>`:isActive?`<span class="tag teal">RUNNING</span>`:'<span class="tag">OPEN</span>'}</div></div>
        <div class="bracket">${bracket}</div>
        <div class="prize-line"><span class="tag gold">ENTRY ${def.entryChips} ✦</span><span class="tag teal">PRIZE ${def.prizeChips} ✦</span><span class="tag">◈ ${def.prizeMoney}</span><span class="tag violet">${esc(relicById(def.item).name)}</span><span class="tag">${esc(cardPool[def.prizeCard].name)}</span></div>
         <div class="duel-actions" style="margin-top:10px">${action}</div>
      </article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL CIRCUIT • FULL CHAMPIONSHIP BRACKETS • STAR CHIPS ARE TOURNAMENT-ONLY</div><h2>Tournament Circuit</h2><p class="modal-sub">Every tournament runs five saved rounds: Open Qualifiers, Round of 16, Quarterfinals, Semifinals, and Championship Finals. Opponents and rewards scale each round. Completed brackets can be replayed from the Journal.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${note?`<p class="consent-note">${esc(note)}</p>`:''}
      ${portraitHtml(['Tournament Steward', 'Ultima'], 'Tournament Steward', [['Tournament Steward', NPC_DIALOGUE.steward.hello], ['Ultima', '']], NPC_DIALOGUE.steward.hello)}
      <p class="dialogue-copy">${esc(NPC_DIALOGUE.steward.hello)}</p><p class="dialogue-copy" style="min-height:0;margin-top:-4px">${esc(npcBanter('steward'))}</p>
      ${state.house.spouse && WIFE_CHEERS[state.house.spouse] ? `<div class="tactical-encouragement"><b>${esc(spouseName().toUpperCase())} • CHEERING AT THE CIRCUIT</b><span>${esc(WIFE_CHEERS[state.house.spouse])}</span></div>` : ''}
      <div class="tournament-grid">${cards}</div>
      <div class="modal-footer"><span class="footer-note">STAR CHIPS ${state.chips} • DUEL COINS ${state.money} • CHAMPIONSHIPS ${Object.values(state.tournaments).filter(t=>t.champion).length}/3</span><button class="secondary-button" data-open-tag-ladder>⚔ 2V2 TAG-TEAM LADDER</button><button class="secondary-button" data-duel="steward">DUEL THE STEWARD</button><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function enterTournament(id) {
    ensureTournamentRecords();
    const def = TOURNAMENTS[id];
    if (!def) return;
    if(def.unlock&&!def.unlock()){showTournamentHub(`${def.name} unlocks after its story arc.`);return;}
    if (state.activeTournament) { showTournamentHub(state.activeTournament.id === id ? '' : 'Finish or exit your current tournament bracket before starting another.'); return; }
    if (state.chips < def.entryChips) { showTournamentHub(`You need ${def.entryChips} Star Chips to enter the ${def.name}. You currently have ${state.chips}. Star Chips are found on the isle and awarded by tournaments.`); return; }
    state.chips -= def.entryChips;
    state.activeTournament = {id, round:0,defeated:[],shadowRounds:[],lastTactic:'clean',startedAt:Date.now()};
    save(); updateHud();
    showTournamentBracket(id);
  }
  function startTournamentMatch(id,tactic='clean') {
    const def = TOURNAMENTS[id], active = state.activeTournament;
    if (!def || !active || active.id !== id) { showTournamentHub(); return; }
    const r = def.rounds[active.round];
    if (!r) { state.activeTournament = null; save(); updateHud(); showTournamentHub(); return; }
    if(tactic==='shadow'){
      active.lastTactic='shadow';active.shadowRounds=active.shadowRounds||[];
      if(!active.shadowRounds.includes(active.round)){active.shadowRounds.push(active.round);state.reputation-=2;state.morality-=1;state.darkSurgeUses=(state.darkSurgeUses||0)+1;}
      state.majorChoices[`Tournament • ${def.name} • ${TOURNAMENT_STAGES[active.round]||`Round ${active.round+1}`}`]='bad';
      save();updateHud();
    }else active.lastTactic='clean';
    const opp = {id:`${id}_${r.id}`, name:r.name, title:`${def.name} • Round ${active.round+1}/${def.rounds.length}`, theme:r.theme, passive:r.passive, art:'♛', color:'#caa96b', rewardMoney:r.rewardMoney, quote:r.duelLine || ''};
    beginDuel(opp, {context:{type:'tournament', tournamentId:id, round:active.round,tactic:active.lastTactic}});
  }

  // ---------------------------------------------------------------------------
  // Duel engine
  // ---------------------------------------------------------------------------
  let duel = null;
  let pendingDeckSwitch = null;

  function buildNpcDeck(theme, tier=0) {
    let base = [...(THEME_DECKS[theme] || THEME_DECKS.rare)];
    if (tier >= 1) base.push(30, 31, 26, 24, 25, 35);
    if (tier >= 3) base.push(31, 30, 25, 24, 35, 41);
    const pool = [];
    while (pool.length < 20) pool.push(...base);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [pool[i],pool[j]] = [pool[j],pool[i]]; }
    return pool;
  }
  function duelLog(text) {
    if (!duel) return;
    duel.log.push(text);
    if (duel.log.length > 40) duel.log.shift();
  }
  function drawCards(side, n, quiet=false) {
    for (let i=0; i<n; i++) {
      if (!side.deck.length) break;
      side.hand.push(side.deck.pop());
    }
    if (!quiet && duel) duelLog(`${side.name} draws ${n===1?'a card':'cards'}.`);
  }
  function effectiveAtk(card, side) {
    let atk = card.atk || 0;
    if (side.atkBonus) atk += side.atkBonus;
    if (side.fieldSpell && (side.fieldSpell.theme === card.theme || side.fieldSpell.theme === 'all')) atk += side.fieldSpell.bonus;
    if (side.buffs && side.buffs[card.theme]) atk += side.buffs[card.theme];
    return atk;
  }
  function sideKeyOf(side) { return side === duel.player ? 'player' : 'ai'; }
  function foeOf(sideKey) { return sideKey === 'player' ? duel.opponentSide : duel.player; }
  function sideOf(sideKey) { return sideKey === 'player' ? duel.player : duel.opponentSide; }

  function applyEffect(sideKey, effect, source) {
    if (!effect) return;
    const side = sideOf(sideKey), foe = foeOf(sideKey);
    const kind = effect.kind;
    if (kind === 'field') {
      side.fieldSpell = {name:source.name, theme:effect.theme, bonus:effect.bonus};
      duelLog(`${side.name}: ${source.name} activates (${effect.theme} +${effect.bonus} ATK).`);
    } else if (kind === 'draw') {
      drawCards(side, effect.n || 1, true);
      duelLog(`${side.name} draws ${effect.n || 1} card${(effect.n||1)>1?'s':''}.`);
    } else if (kind === 'destroyStrongest') {
      if (foe.field.length) {
        let idx = 0;
        for (let i=1;i<foe.field.length;i++) if (effectiveAtk(foe.field[i], foe) > effectiveAtk(foe.field[idx], foe)) idx = i;
        const gone = foe.field.splice(idx,1)[0];
        duelLog(`${source.name} destroys ${gone.name}.`);
      } else duelLog(`${source.name} finds no monster to destroy.`);
    } else if (kind === 'destroyAllEnemy') {
      if (foe.field.length) { const n = foe.field.length; foe.field = []; duelLog(`${source.name} destroys all ${n} opposing monster${n>1?'s':''}.`); }
      else duelLog(`${source.name} finds no opposing monsters.`);
    } else if (kind === 'burn') {
      foe.lp -= effect.n; duelLog(`${source.name} deals ${effect.n} damage.`);
    } else if (kind === 'heal') {
      const before = side.lp; side.lp = Math.min(side.maxLp, side.lp + effect.heal); duelLog(`${side.name} restores ${side.lp-before} LP.`);
    } else if (kind === 'shield') {
      side.shield += effect.n; duelLog(`${side.name} raises a damage ward (${effect.n} attack${effect.n>1?'s':''}).`);
      if (effect.heal) { const before=side.lp; side.lp=Math.min(side.maxLp, side.lp+effect.heal); if(side.lp>before) duelLog(`${side.name} restores ${side.lp-before} LP.`); }
      if (effect.destroyStrongest && foe.field.length) {
        let idx=0; for(let i=1;i<foe.field.length;i++) if(effectiveAtk(foe.field[i],foe)>effectiveAtk(foe.field[idx],foe)) idx=i;
        const gone=foe.field.splice(idx,1)[0]; duelLog(`${source.name} destroys ${gone.name}.`);
      }
    } else if (kind === 'summonTheme') {
      if (side.field.length < 3) {
        let best = -1, bestAtk = -1;
        side.deck.forEach((id,i) => { const c=cardPool[id]; if(c.type==='monster' && c.theme===effect.theme && c.atk>bestAtk){best=i;bestAtk=c.atk;} });
        if (best >= 0) {
          const id = side.deck.splice(best,1)[0], c = cardPool[id];
          side.field.push({...c, attacked:false, uid:duel.uid++});
          duelLog(`${side.name} Special Summons ${c.name} from the deck.`);
        } else duelLog(`${side.name} has no ${effect.theme} monster left in the deck.`);
      } else duelLog(`${side.name}’s monster zone is full.`);
    } else if (kind === 'buff') {
      side.buffs[effect.theme] = (side.buffs[effect.theme] || 0) + effect.amount;
      duelLog(`${side.name}: all ${effect.theme} monsters gain +${effect.amount} ATK for the duel.`);
    }
  }

  function playCard(sideKey, handIndex) {
    if (!duel || duel.turn !== sideKey || duel.over) return false;
    const side = sideOf(sideKey), foe = foeOf(sideKey);
    const id = side.hand[handIndex];
    if (id === undefined) return false;
    const card = cardPool[id];
    if (!card || side.energy < card.cost) return false;
    if (card.type === 'monster' && side.field.length >= 3) return false;
    side.energy -= card.cost;
    side.hand.splice(handIndex,1);
    if (card.type === 'monster') {
      side.field.push({...card, attacked:false, uid:duel.uid++});
      duelLog(`${side.name} summons ${card.name} (${effectiveAtk(card, side)} ATK).`);
      if (card.onSummon) applyEffect(sideKey, card.onSummon, card);
    } else {
      duelLog(`${side.name} activates ${card.name}.`);
      if (card.effect) applyEffect(sideKey, card.effect, card);
    }
    return true;
  }

  function resolveAttack(sideKey, fieldIndex) {
    if (!duel || duel.turn !== sideKey || duel.over) return false;
    const side = sideOf(sideKey), foe = foeOf(sideKey);
    const attacker = side.field[fieldIndex];
    if (!attacker || attacker.attacked) return false;
    attacker.attacked = true;
    if (foe.shield > 0) {
      foe.shield -= 1;
      duelLog(`${attacker.name} strikes, but ${foe.name}’s ward absorbs the blow.`);
      return true;
    }
    const aAtk = effectiveAtk(attacker, side);
    if (!foe.field.length) {
      foe.lp -= aAtk;
      duelLog(`${attacker.name} attacks directly for ${aAtk}.`);
      return true;
    }
    let targetIndex = 0;
    for (let i=1;i<foe.field.length;i++) if (effectiveAtk(foe.field[i], foe) < effectiveAtk(foe.field[targetIndex], foe)) targetIndex = i;
    const defender = foe.field[targetIndex];
    const dAtk = effectiveAtk(defender, foe);
    if (aAtk > dAtk) {
      foe.field.splice(targetIndex,1);
      foe.lp -= (aAtk - dAtk);
      duelLog(`${attacker.name} destroys ${defender.name} and deals ${aAtk-dAtk} damage.`);
    } else if (aAtk < dAtk) {
      side.field.splice(fieldIndex,1);
      side.lp -= (dAtk - aAtk);
      duelLog(`${defender.name} destroys ${attacker.name} and deals ${dAtk-aAtk} damage.`);
    } else {
      foe.field.splice(targetIndex,1);
      side.field.splice(fieldIndex,1);
      duelLog(`${attacker.name} and ${defender.name} destroy each other in a clash.`);
    }
    return true;
  }

  function createDuel(opponent, context) {
    const theme = activeTheme();
    const dm = diff();
    const passive = opponent.passive || {name:'None', type:'none', value:0, desc:'No passive.'};
    const arcTier = context.type === 'story' ? (ARC_TIERS[storyEventById(context.storyId)?.arcTier] || null) : null;
    const tournamentRound = context.type==='tournament'?Number(context.round||0):context.type==='legends'?Number(context.round||0):0;
    const tournamentScale = (context.type==='tournament'||context.type==='legends')?{lp:250*tournamentRound,atk:70*tournamentRound,power:Math.min(4,tournamentRound)}:{lp:0,atk:0,power:0};
    let oppMax = 4000 + dm.oppLp + (arcTier?.lp || 0) + tournamentScale.lp;
    if (passive.type === 'lp') oppMax += passive.value || 0;
    let oppAtkBonus = dm.oppAtk + (arcTier?.atk || 0) + tournamentScale.atk;
    if (passive.type === 'atk') oppAtkBonus += passive.value || 0;
    if (passive.name === 'Crown Aura') oppAtkBonus += 100;
    const oppEnergyBonus = passive.type === 'energy' ? (passive.value || 0) : 0;
    const oppDrawBonus = passive.type === 'draw' ? (passive.value || 0) : 0;
    const oppShield = passive.type === 'shield' ? (passive.value || 0) : 0;
    const wp = wifePassive();
    const spirit = state.house.spiritBonus || 0;
    const crestLp = state.crest ? 300 : 0;
    const wifeLp = (wp?.type==='lp'?wp.value:0) + (wp?.lp || 0);
    const shadowSurge=context.tactic==='shadow';
    const tagTeamSupport=context.type==='story'&&context.storyId==='unsealedRemnant';
    const isTag = context.type === 'tag';
    const basePlayerLp = 4000 + spirit + crestLp + wifeLp;
    if (isTag) { oppMax = 8000 + dm.oppLp + (arcTier?.lp || 0); }
    const player = {name:isTag?`Ultima & ${TAG_PARTNERS.find(p=>p.id===context.partnerId)?.name||'Partner'}`:'Ultima', isAI:false, lp:isTag?8000:basePlayerLp, maxLp:isTag?8000:basePlayerLp, deck:buildBattleDeck(theme), hand:[], field:[], energy:0,
      shield:(wp?.type==='shield'?wp.value:0) + (wp?.shield || 0) + (tagTeamSupport?1:0), fieldSpell:null, buffs:{},
      energyBonus:(state.house.upgrades.includes('duelWing')?1:0) + (wp?.type==='energy'?wp.value:0) + (wp?.energy || 0) + (shadowSurge?1:0) + (isTag?1:0),
      drawBonus:(wp?.type==='draw'?wp.value:0) + (wp?.draw || 0) + (tagTeamSupport?1:0) + (isTag?1:0),
      atkBonus:(wp?.type==='atk'?wp.value:0) + (wp?.atk || 0) + (state.crest ? 100 : 0) + (shadowSurge?450:0) + (tagTeamSupport?150:0)};
    const opponentSide = {name:opponent.name, isAI:true, lp:oppMax, maxLp:oppMax, deck:buildNpcDeck(opponent.theme, Math.max(arcTier?.power||0,tournamentScale.power)), hand:[], field:[], energy:0, shield:oppShield, fieldSpell:null, buffs:{}, energyBonus:oppEnergyBonus, drawBonus:oppDrawBonus, atkBonus:oppAtkBonus};
    duel = {opponent, context, player, opponentSide, round:1, turn:'player', over:false, log:[], uid:1,
      tag:isTag?{partnerId:context.partnerId, partnerName:TAG_PARTNERS.find(p=>p.id===context.partnerId)?.name||'Partner', opp1:context.opp1||opponent.name, opp2:context.opp2||'Rival Partner', sync:15, overdrive:false, shadowCalled:false, partnerTurn:false}:null};
    if (isTag) duelLog(`2v2 Tag-Team: 8,000 shared team LP • ${duel.tag.partnerName} fights beside Ultima against ${duel.tag.opp1} & ${duel.tag.opp2}.`);
    if (spirit) { state.house.spiritBonus = 0; duelLog(`Duel spirit restored at home: +${spirit} starting LP.`); }
    if (arcTier) duelLog(`${arcTier.name} tier: +${arcTier.lp} opponent LP, +${arcTier.atk} opponent ATK, reinforced deck.`);
    if(context.type==='tournament'||context.type==='legends')duelLog(`${TOURNAMENT_STAGES[tournamentRound]||'Final round'} scaling: +${tournamentScale.lp} opponent LP, +${tournamentScale.atk} opponent ATK, synergy tier ${tournamentScale.power+1}.`);
    if(shadowSurge)duelLog('Millennium Shadow Surge: +450 ATK and +1 energy. The crowd and rivals will remember this choice.');
    if(tagTeamSupport)duelLog('Yugi joins the tag-team duel: +150 ATK, +1 starting draw, and 1 shared shield.');
    if (theme === 'grave' || theme === 'toon') {
      const fs = theme === 'grave' ? {name:'Necrovalley', theme:'grave', bonus:400} : {name:'Toon World', theme:'toon', bonus:400};
      player.fieldSpell = fs;
      duelLog(`Threshold Dominion: ${fs.name} activates automatically on Turn 1.`);
    }
    if (state.house.upgrades.includes('duelWing')) duelLog('Duel Wing passive: +1 energy every turn.');
    if (wp) duelLog(`${wp.name}: ${wp.desc}`);
    drawCards(player, 4 + 1 + (player.drawBonus || 0), true);
    drawCards(opponentSide, 4 + oppDrawBonus, true);
    duelLog(`${opponent.name} brings ${opponentSide.maxLp} LP and ${passive.name}: ${passive.desc}`);
    startPlayerTurn();
    return duel;
  }

  function startPlayerTurn() {
    if (!duel) return;
    duel.turn = 'player';
    duel.player.energy = Math.min(10, 2 + duel.round + (duel.player.energyBonus || 0));
    duel.player.field.forEach(m => m.attacked = false);
    drawCards(duel.player, 1, true);
    duelLog(`Turn ${duel.round}: Ultima draws 1. Energy ${duel.player.energy}.`);
  }

  function checkDuelEnd() {
    if (!duel) return true;
    if (duel.opponentSide.lp <= 0) { finishDuel(true); return true; }
    if (duel.player.lp <= 0) { finishDuel(false); return true; }
    return false;
  }
  function afterPlayerAction() {
    if (!duel) return;
    if (checkDuelEnd()) return;
    renderDuel();
  }
  function cardScore(card, side) {
    if (card.type === 'monster') return 40 + (card.atk || 0)/100 + (card.onSummon ? 14 : 0);
    if (card.effect?.kind === 'field') return side.fieldSpell ? -20 : 90;
    if (card.effect?.kind === 'draw' || card.effect?.kind === 'heal') return 74;
    if (card.effect?.kind === 'destroyAllEnemy') return side === duel.player ? 62 : 68;
    if (card.effect?.kind === 'destroyStrongest') return 58;
    if (card.effect?.kind === 'shield') return 50;
    if (card.effect?.kind === 'summonTheme') return side.field.length < 3 ? 80 : 10;
    if (card.effect?.kind === 'buff') return 55;
    return 35;
  }
  function endPlayerTurn() {
    if (!duel || duel.turn !== 'player' || duel.over) return;
    duel.turn = 'ai';
    const ai = duel.opponentSide, pl = duel.player;
    duelLog('Ultima ends the turn.');
    if (duel.tag) {
      const tag = duel.tag;
      tag.sync = Math.min(100, tag.sync + 18);
      // Tag Partner AI: plays onto the shared field and guards Ultima's monsters.
      tag.partnerTurn = true;
      const savedName = pl.name; pl.name = tag.partnerName;
      pl.energy = Math.min(10, 3 + duel.round + (pl.energyBonus || 0));
      pl.field.forEach(m => m.attacked = false);
      drawCards(pl, 1, true);
      duelLog(`${tag.partnerName} tags in and draws 1. Tag Sync ${tag.sync}%.`);
      let pguard = 0;
      while (pguard++ < 6 && ai.lp > 0) {
        const plays = pl.hand.map((id,i) => ({id, i, card:cardPool[id]}))
          .filter(x => x.card.cost <= pl.energy && (x.card.type !== 'monster' || pl.field.length < 3));
        if (!plays.length) break;
        plays.sort((a,b) => cardScore(b.card, pl) - cardScore(a.card, pl));
        if (!playCard('player', plays[0].i)) break;
        tag.sync = Math.min(100, tag.sync + 6);
      }
      let patk = 0;
      while (patk++ < 5 && ai.lp > 0) {
        const idx = pl.field.findIndex(m => !m.attacked);
        if (idx < 0) break;
        resolveAttack('player', idx);
      }
      if (ai.lp <= 0) { finishDuel(true); return; }
      tag.partnerTurn = false; pl.name = savedName;
      duelLog(`${tag.partnerName} tags out; ${ai.name} steps up for the rival pair.`);
    }
    ai.energy = Math.min(10, 2 + duel.round + (ai.energyBonus || 0) + (duel.tag ? 1 : 0));
    ai.field.forEach(m => m.attacked = false);
    if (duel.tag) ai.name = duel.round % 2 === 0 ? duel.tag.opp2 : duel.tag.opp1;
    drawCards(ai, 1, true);
    duelLog(`${ai.name} draws 1 and has ${ai.energy} energy.`);
    let guard = 0;
    while (guard++ < 10 && pl.lp > 0) {
      const plays = ai.hand.map((id,i) => ({id, i, card:cardPool[id]}))
        .filter(x => x.card.cost <= ai.energy && (x.card.type !== 'monster' || ai.field.length < 3))
        .filter(x => !(x.card.effect?.kind === 'field' && ai.fieldSpell));
      if (!plays.length) break;
      plays.sort((a,b) => cardScore(b.card, ai) - cardScore(a.card, ai));
      const chosen = plays[0];
      if (!playCard('ai', chosen.i)) break;
      if (pl.lp <= 0) break;
    }
    let attacks = 0;
    while (attacks++ < 8 && pl.lp > 0) {
      const idx = ai.field.findIndex(m => !m.attacked);
      if (idx < 0) break;
      resolveAttack('ai', idx);
      if (pl.lp <= 0) break;
    }
    if (pl.lp <= 0) { finishDuel(false); return; }
    duel.round++;
    startPlayerTurn();
    renderDuel();
  }

  function launchDuel(npc, opts={}) {
    if (!npc) return;
    const context = opts.context || {type:'normal', npcId:npc.id};
    if (npc.lock && state.deckSealed) {
      openModal(`<div class="modal-head"><div><div class="modal-kicker">DECK TRIAL BLOCKED • SEALED DECKS</div><h2>Recover your advanced deck first</h2><p class="modal-sub">This trial requires Ultima’s ${DECKS[npc.lock].name}, but your advanced decks are sealed. Win a Shadow Game against the Hooded Rare Hunter or pay 200 duel coins at Ivy’s shop to recover them.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="duel-actions"><button class="secondary-button" data-close>BACK AWAY</button><button class="primary-button" data-open-shop>VISIT IVY’S SHOP</button></div>`, 'small');
      return;
    }
    if (npc.lock && state.deck !== npc.lock) {
      pendingDeckSwitch = {npcId:npc.id, opts};
      openModal(`<div class="modal-head"><div><div class="modal-kicker">DECK TRIAL • ${npc.name.toUpperCase()}</div><h2>${npc.lock === 'grave' ? 'Gravekeeper Trial' : 'Toon Showcase'}</h2><p class="modal-sub">${npc.name}’s challenge can only be met with Ultima’s <b>${DECKS[npc.lock].name}</b>. Your active deck is ${DECKS[state.deck].name}. Switch decks to continue, or come back later. Both starting decks are strong and ready.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="duel-actions"><button class="secondary-button" data-close>CANCEL</button><button class="primary-button" data-duel-switch="${npc.id}">SWITCH TO ${DECKS[npc.lock].name.toUpperCase()} & DUEL</button></div>`, 'small');
      return;
    }
    beginDuel(npc, opts);
  }
  function beginDuel(npc, opts={}) {
    const context = opts.context || {type:'normal', npcId:npc.id};
    const opponent = {
      id:npc.id, name:npc.name || 'Challenger', title:npc.title || 'Tournament Duelist', theme:npc.theme || 'rare',
      passive:npc.passive || {name:'None', type:'none', value:0, desc:'No special passive.'}, art:npc.art || '♛', color:npc.color || '#caa96b',
      quote: npc.quote || NPC_DIALOGUE[npc.id]?.duel || PARTNER_DUEL_LINES[npc.id] || ''
    };
    createDuel(opponent, context);
    renderDuel();
  }
  function forceDeckSwitch() {
    if (!pendingDeckSwitch) return;
    const npc = npcById(pendingDeckSwitch.npcId);
    if (!npc || !npc.lock) return;
    state.deck = npc.lock; state.deckSealed = false; save(); updateHud();
    const opts = pendingDeckSwitch.opts; pendingDeckSwitch = null;
    closeModal();
    beginDuel(npc, opts);
  }

  function fieldHtml(side, sideKey, isPlayer) {
    if (!side.field.length) return `<div class="empty-field">${isPlayer?'No monsters summoned. Play a monster from your hand.':'No opposing monsters.'}</div>`;
    return side.field.map((m,i) => {
      const atk = effectiveAtk(m, side);
      const canAttack = isPlayer && duel.turn === 'player' && !m.attacked;
      return `<div class="field-card ${isPlayer?'':'enemy'}"><div class="fc-top"><span class="fc-icon">${m.icon}</span><span class="fc-name">${esc(m.name)}</span></div><div class="fc-stat"><span>${atk} ATK</span>${isPlayer ? `<button class="fc-attack" data-attack="${i}" ${canAttack?'':'disabled'}>${m.attacked?'USED':'ATTACK'}</button>` : `<span class="tag">${sideKey==='ai'?'AI':'FIELD'}</span>`}</div></div>`;
    }).join('');
  }
  function renderDuel() {
    if (!duel) return;
    const d = duel, p = d.player, ai = d.opponentSide, ctx = d.context;
    const tags = [];
    if (ctx.type === 'shadow') tags.push('<span class="tag danger">SHADOW GAME</span>');
    if (ctx.type === 'tournament') tags.push(`<span class="tag gold">${esc(TOURNAMENTS[ctx.tournamentId].short)} • ${esc(TOURNAMENT_STAGES[ctx.round]||'ROUND')} ${ctx.round+1}/${TOURNAMENTS[ctx.tournamentId].rounds.length}</span>`);
    if (ctx.type === 'legends') tags.push(`<span class="tag gold">STARFALL LEGENDS • ${esc(TOURNAMENT_STAGES[ctx.round]||'ROUND')} ${ctx.round+1}/6</span>`);
    if (ctx.type === 'relic') tags.push(`<span class="tag violet">RELIC DUEL • ${esc(relicById(ctx.relic).name.toUpperCase())}</span>`);
    if (ctx.type === 'ceremonial') tags.push('<span class="tag gold">CEREMONIAL DUEL</span>');
    if (ctx.type === 'story') tags.push('<span class="tag gold">STORY DUEL</span>');
    if (ctx.type === 'tag') tags.push(`<span class="tag teal">2V2 TAG-TEAM • ${esc(d.tag.partnerName.toUpperCase())}</span>`);
    if (state.deckSealed) tags.push('<span class="tag danger">RESERVE DECK</span>');
    const stakes = ctx.type === 'shadow' ? `<div class="duel-stakes"><b>${ai.name}:</b> ${ai.id === 'special' || d.opponent.id === 'special' ? 'Lose: 20% duel coins and one Millennium Item. Win: coins, rare card, Millennium Ring, and reclaimed items.' : 'Lose: advanced decks sealed. Win: coins, rare card, Millennium Rod, and sealed decks restored.'}</div>` : '';
    const hand = p.hand.map((id,i) => {
      const c = cardPool[id];
      const canPlay = d.turn === 'player' && p.energy >= c.cost && (c.type !== 'monster' || p.field.length < 3);
      return `<article class="hand-card"><div class="hc-top"><span class="hc-icon">${c.icon}</span><div><div class="hc-name">${esc(c.name)}</div><div class="hc-meta">${c.type.toUpperCase()} • COST ${c.cost}${c.atk?` • ${c.atk} ATK`:''}</div></div></div><div class="hc-desc">${esc(c.desc)}</div><button class="hc-play ${canPlay?'primary-button':'secondary-button'}" data-play-card="${i}" ${canPlay?'':'disabled'}>${c.type==='monster'?'SUMMON':c.type==='trap'?'SET TRAP':'ACTIVATE'}</button></article>`;
    }).join('');
    const logs = d.log.slice(-8).reverse().map(l=>`<div>${esc(l)}</div>`).join('');
    const pct = (lp,max) => Math.max(0, Math.min(100, lp/max*100));
    openModal(`<div class="duel-top"><div><div class="modal-kicker">DUEL • ${esc(d.opponent.title || '').toUpperCase()}</div><h2>${esc(ai.name)}</h2>${d.opponent.quote?`<p class="duel-quote">${esc(d.opponent.quote)}</p>`:''}<div class="duel-badge">${tags.join('')}<span class="tag">TURN ${d.round}</span><span class="tag gold">${d.turn==='player'?'ULTIMA’S TURN':'OPPONENT TURN'}</span>${p.shield?`<span class="tag teal">WARD ${p.shield}</span>`:''}${ai.shield?`<span class="tag danger">AI WARD ${ai.shield}</span>`:''}</div></div><div class="modal-actions" style="margin:0"><button class="secondary-button surrender" data-surrender>SURRENDER</button></div></div>
      ${stakes}
      ${d.tag?`<div class="house-panel tag-panel"><div class="modal-kicker">TAG SYNC GAUGE • SHARED 8,000 LP TEAM POOL</div><div class="tag-pair"><b>ULTIMA & ${esc(d.tag.partnerName.toUpperCase())}</b> <span>VS</span> <b>${esc(d.tag.opp1)} & ${esc(d.tag.opp2)}</b></div><div class="lp-track" style="margin:7px 0"><i style="width:${Math.min(100,d.tag.sync)}%;background:linear-gradient(90deg,#69cbb0,#edc976,#8ce6ff)"></i></div><p class="consent-note">${d.tag.sync>=100&&!d.tag.overdrive?'UNITED OVERDRIVE READY — unleash the Tag Finisher for +800 team LP and +1,200 ATK!':'Protect each other’s monsters and chain spells across the shared field to fill the gauge.'}</p>${d.tag.sync>=100&&!d.tag.overdrive?'<button class="primary-button" data-tag-overdrive>✦ UNITED OVERDRIVE • TAG FINISHER</button>':''}${d.tag.shadowCalled?`<p class="consent-note">${esc(tagBanter(d.tag.partnerId,'shadow'))}</p>`:''}</div>`:''}
      <div class="board-zone"><div class="zone-head"><b>${esc(ai.name)}</b><span>LP ${Math.max(0,ai.lp)} / ${ai.maxLp} • HAND ${ai.hand.length} • DECK ${ai.deck.length}</span></div><div class="lp-track" style="margin-bottom:8px"><i style="width:${pct(ai.lp,ai.maxLp)}%;background:linear-gradient(90deg,#df9188,#c76f67)"></i></div>${ai.fieldSpell?`<div class="field-banner">FIELD: ${esc(ai.fieldSpell.name)} — ${ai.fieldSpell.theme} monsters +${ai.fieldSpell.bonus} ATK</div>`:''}<div class="field-line">${fieldHtml(ai,'ai',false)}</div><div class="passive-line" style="margin-bottom:0"><b>${esc(d.opponent.passive?.name?.toUpperCase() || 'PASSIVE')}</b><span>${esc(d.opponent.passive?.desc || '')}${ai.atkBonus ? ` • AI ATK bonus +${ai.atkBonus}` : ''}</span></div></div>
      <div class="board-zone"><div class="zone-head"><b>ULTIMA • ${state.deckSealed?'RESERVE DECK':DECKS[state.deck].name}</b><span>LP ${Math.max(0,p.lp)} / ${p.maxLp} • ENERGY ${p.energy} • DECK ${p.deck.length}</span></div><div class="lp-track" style="margin-bottom:8px"><i style="width:${pct(p.lp,p.maxLp)}%"></i></div>${p.fieldSpell?`<div class="field-banner">FIELD: ${esc(p.fieldSpell.name)} — ${p.fieldSpell.theme} monsters +${p.fieldSpell.bonus} ATK</div>`:''}<div class="field-line">${fieldHtml(p,'player',true)}</div></div>
      <div class="board-zone"><div class="zone-head"><b>ULTIMA’S HAND</b><span>${d.turn==='player'?'CHOOSE A CARD TO SUMMON OR ACTIVATE':'WAIT FOR OPPONENT TURN'}</span></div><div class="hand-zone">${hand || '<div class="empty-field">Your hand is empty. End the turn.</div>'}</div></div>
      <div class="duel-footer"><div class="duel-badge"><span class="tag">KEYWORD: ATTACK TARGETS THE WEAKEST OPPOSING MONSTER</span><span class="tag teal">SHIELD ${p.shield}</span><span class="tag danger">AI SHIELD ${ai.shield}</span></div><button class="primary-button" data-end-turn ${d.turn==='player'?'':'disabled'}>END TURN →</button></div>
      <div class="duel-log">${logs}</div>`, 'duel-modal wide');
  }

  function showDuelResult(won, title, body, buttons) {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${won?'VICTORY':'DEFEAT'} • DUEL RESULT</div><h2>${esc(title)}</h2><p class="modal-sub">${esc(body)}</p></div></div><div class="duel-actions">${buttons}</div>`, 'small');
  }
  const coinBonus = base => Math.round(base * diff().reward * (state.house.upgrades.includes('library') ? 1.1 : 1));

  function finishDuel(won) {
    if (!duel) return;
    const d = duel; duel = null;
    const ctx = d.context, npc = ctx.npcId ? npcById(ctx.npcId) : null;
    if (ctx.type === 'story') return finishStoryDuel(ctx, won);
    if (ctx.type === 'tournament') return finishTournament(ctx, won);
    if (ctx.type === 'legends') return finishLegendsRound(ctx, won);
    if (ctx.type === 'sidequest') return finishSideQuestDuel(ctx, won);
    if (ctx.type === 'tag') return finishTagDuel(ctx, won);
    if (ctx.type === 'ceremonial') {
      if (won) {
        state.story.ceremonialDone = true;
        state.majorChoices['The Ceremonial Duel'] = 'complete';
        state.reputation += 2;
        const coins = coinBonus(300); state.money += coins; state.duelCount++;
        if (!state.cards.includes(26)) state.cards.push(26);
        save(); updateHud();
        showDuelResult(true, 'The Ceremonial Duel Complete', `The last card settles, and the harbor square is quiet for one held breath. Then Yugi laughs—relieved, delighted, entirely himself. “That was the best duel of my life,” he says, and means it. The Pharaoh’s voice joins his, warm as the Puzzle’s gold: “You played with your whole heart, Ultima. I could not ask for a better end to this chapter.” Ultima bests Yugi in a duel full of trust rather than bitterness. +${coins} duel coins, Dark Magician added to the collection, +2 Reputation, and the original-arc finale is saved as complete.`, '<button class="primary-button" data-close>CONTINUE</button>');
      } else {
        save(); updateHud();
        showDuelResult(false, 'Yugi wins the ceremonial duel', 'Yugi sets his last card down, then reaches across the table before the crowd can even react. “You made me earn every turn,” he says. “That’s the best gift you could give me.” The Pharaoh adds softly, “A duel does not end in a single hand. Rest, and come back when you’re ready.” No penalty. The rematch is always open, and the finale waits for Ultima whenever he chooses.', '<button class="primary-button" data-close>CONTINUE</button>');
      }
      return;
    }
    if (ctx.type === 'shadow') return finishShadow(ctx, won, npc);
    if (ctx.type === 'relic') return finishRelic(ctx, won, npc);
    // normal / friendly Pegasus
    if (!won) {
      save(); updateHud();
      const loseLine = NPC_DIALOGUE[npc?.id]?.lose || '';
      showDuelResult(false, `Duel lost to ${npc?.name || 'the opponent'}`, `No coins or penalties for a friendly loss. Adjust your deck or try again whenever you choose.${loseLine ? ` ${loseLine}` : ''}`, `<button class="primary-button" data-close>CONTINUE</button>${npc && !npc.shadowTier ? `<button class="secondary-button" data-duel="${npc.id}">TRY AGAIN</button>` : ''}`);
      return;
    }
    if (ctx.friendlyPegasus && relicCount() < 3) {
      const coins = coinBonus(Math.round((npc.rewardMoney || 100) * .5));
      state.money += coins;
      save(); updateHud();
      showDuelResult(true, 'Friendly spar won', `Pegasus inclines his head. “A pleasant warm-up. You have a duelist’s instincts.” +${coins} duel coins. No Millennium Item or rescue is possible yet—the estate still requires three Millennium Items for the real game.`, '<button class="primary-button" data-close>CONTINUE</button>');
      return;
    }
    const first = !state.won[npc.id];
    const coins = coinBonus((npc.rewardMoney || 70) * (first ? 1 : .4));
    state.money += coins;
    const notes = [`+${coins} duel coins${first?'':' (rematch pays 40%)'}`];
    if (first) { state.won[npc.id] = true; state.duelCount++; }
    else state.rematchWins++;
    if (npc.rewardCard !== undefined && !state.cards.includes(npc.rewardCard)) { state.cards.push(npc.rewardCard); notes.push(`${cardPool[npc.rewardCard].name} added to your collection.`); }
    if (npc.id === 'pegasus' && !state.story.grandfatherRescued) {
      if (relicCount() >= 3) {
        acquireItem('eye', true); state.story.grandfatherRescued = true;
        notes.push('“A promise is a promise,” Pegasus says, removing the Millennium Eye and placing it in Ultima’s palm. From the far door, Solomon Muto hurries in, alive and indignant: “I told you I was fine! I was winning the conversation!” Yugi’s grandfather is freed and the Millennium Eye is claimed.');
      } else notes.push('Pegasus’s gate was not ready for the rescue—three Millennium Items are required.');
    }
    const winLine = NPC_DIALOGUE[npc.id]?.win || '';
    save(); updateHud();
    showDuelResult(true, `${npc.name} defeated`, `${notes.join(' ')}${winLine ? ` ${winLine}` : ''}`, `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-duel="${npc.id}">REMATCH</button>`);
  }

  function finishShadow(ctx, won, npc) {
    const special = npc.shadowTier === 'special';
    const notes = [];
    if (won) {
      const firstWin = !state.shadowWins[npc.id];
      const base = npc.rewardMoney || (special ? 350 : 180);
      const coins = coinBonus(base);
      state.money += coins; notes.push(`+${coins} duel coins.`);
      state.shadowWins[npc.id] = (state.shadowWins[npc.id] || 0) + 1;
      if (firstWin) { state.duelCount++; state.won[npc.id] = true; }
      else state.rematchWins++;
      if (npc.rewardCard !== undefined && !state.cards.includes(npc.rewardCard)) { state.cards.push(npc.rewardCard); notes.push(`${cardPool[npc.rewardCard].name} added to your collection.`); }
      const heldByNpc = recoveryList().filter(r => r.holder === npc.id);
      for (const rec of heldByNpc) {
        const relic = relicById(rec.item);
        if (relic && acquireItem(rec.item, true)) notes.push(`${relic.name} recovered from ${npc.name}.`);
      }
      if (npc.id === 'hunter') {
        if (acquireItem('rod', true)) notes.push('Millennium Rod claimed — the Serpent’s Will can speak with Ultima.');
        if (state.deckSealed) { state.deckSealed = false; if (state.deck === 'reserve') state.deck = 'grave'; notes.push('Your advanced decks are restored.'); }
      }
      if (npc.id === 'special') {
        if (acquireItem('ring', true)) notes.push('Millennium Ring claimed — the Thief’s Echo can speak with Ultima.');
      }
      const winLine = NPC_DIALOGUE[npc.id]?.win || '';
      save(); updateHud();
      showDuelResult(true, `${npc.name} defeated in a Shadow Game`, `${notes.join(' ')}${winLine ? ` ${winLine}` : ''}`, `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-shadow-consent="${npc.id}">FACE AGAIN • STAKES SHOWN</button>`);
    } else {
      if (special) {
        const pct = Math.min(.6, .2 * diff().penalty);
        const loss = Math.round(state.money * pct); state.money = Math.max(0, state.money - loss);
        notes.push(`${loss} duel coins (${Math.round(pct*100)}%) vanish into Arcana’s shadow.`);
        const owned = RELICS.filter(r => state.items[r.id]).map(r => r.id);
        if (owned.length) {
          const itemId = owned[Math.floor(Math.random()*owned.length)];
          state.items[itemId] = false;
          addRecovery(itemId, 'special');
          notes.push(`Arcana carries off the ${relicById(itemId).name}. Beat Arcana again to recover it.`);
        } else notes.push('No Millennium Item was held, so none could be taken.');
      } else {
        if (!state.deckSealed) {
          state.deckSealed = true; state.deck = 'reserve';
          notes.push('Your Gravekeeper and Toon decks are sealed. Only the Reserve Deck remains until you win a Shadow Game against the Hooded Hunter or pay 200 duel coins at Ivy’s shop.');
        } else {
          const loss = Math.round(state.money * Math.min(.4, .15 * diff().penalty)); state.money = Math.max(0, state.money - loss);
          notes.push(`Already sealed: ${loss} duel coins are lost to the shadow.`);
        }
      }
      const loseLine = NPC_DIALOGUE[npc.id]?.lose || '';
      save(); updateHud();
      showDuelResult(false, `Shadow Game lost to ${npc.name}`, `${notes.join(' ')}${loseLine ? ` ${loseLine}` : ''}`, `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-shadow-consent="${npc.id}">FACE AGAIN • STAKES SHOWN</button>`);
    }
  }

  function finishRelic(ctx, won, npc) {
    const item = relicById(ctx.relic);
    const notes = [];
    if (won) {
      const wasOwned = !!state.items[item.id];
      if (!wasOwned) { acquireItem(item.id, true); notes.push(`${item.name} reclaimed and returned to Ultima’s bond.`); }
      else notes.push(`${item.name} defended.`);
      const coins = coinBonus(55); state.money += coins; notes.push(`+${coins} duel coins.`);
      if (!state.won[npc.id]) { state.won[npc.id] = true; } else state.rematchWins++;
      const winLine = NPC_DIALOGUE[npc.id]?.win || `“The ${item.name.toLowerCase()} is yours again,” ${npc.name} concedes.`;
      save(); updateHud();
      showDuelResult(true, `${npc.name} defeated in a relic duel`, `${notes.join(' ')} ${winLine}`, '<button class="primary-button" data-close>CONTINUE</button>');
    } else {
      if (state.items[item.id]) {
        state.items[item.id] = false;
        addRecovery(item.id, npc.id);
        notes.push(`${npc.name} reclaims the ${item.name}. It can be recovered by challenging ${npc.name} to another relic duel.`);
      } else {
        addRecovery(item.id, npc.id);
        notes.push(`${item.name} remains with ${npc.name}. Try again whenever you choose.`);
      }
      const loseLine = NPC_DIALOGUE[npc.id]?.lose || `“I will keep the ${item.name.toLowerCase()} warm for you,” ${npc.name} says.`;
      save(); updateHud();
      showDuelResult(false, `${npc.name} wins the relic duel`, `${notes.join(' ')} ${loseLine}`, `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-relic-duel="${item.id}">TRY AGAIN</button>`);
    }
  }

  function finishTournament(ctx, won) {
    const def = TOURNAMENTS[ctx.tournamentId], active = state.activeTournament;
    if (!def || !active) { showTournamentHub(); return; }
    ensureTournamentRecords();
    active.defeated=active.defeated||[];
    const record=state.tournaments[def.id];
    if (won) {
      const roundIndex=active.round, r = def.rounds[roundIndex];
      const coins = coinBonus((r.rewardMoney || 50)*(1+roundIndex*.12)); state.money += coins;
      const notes = [`${TOURNAMENT_STAGES[roundIndex]||`Round ${roundIndex+1}`} won: +${coins} duel coins.`];
      active.defeated.push(r.name);active.lastTactic=ctx.tactic||'clean';
      const memoryKey=`Tournament • ${def.name} • ${TOURNAMENT_STAGES[roundIndex]||`Round ${roundIndex+1}`}`;
      if(ctx.tactic==='shadow') notes.push('Rivals respect the force of the Shadow Surge; friends and the crowd remember its cost.');
      else {if(!(active.shadowRounds||[]).includes(roundIndex))state.majorChoices[memoryKey]='good';notes.push('The crowd remembers Ultima keeping this match clean.');}
      record.history.push({round:roundIndex,opponent:r.name,tactic:ctx.tactic||'clean',won:true,at:Date.now()});
      record.roundsCleared=Math.max(record.roundsCleared,active.defeated.length);
      const stageCards=[undefined,undefined,25,24,35,41];
      const foil=stageCards[roundIndex];
      if(foil!==undefined&&cardPool[foil]){if(!state.cards.includes(foil))state.cards.push(foil);state.foilCards=state.foilCards||[];if(!state.foilCards.includes(foil))state.foilCards.push(foil);notes.push(`${cardPool[foil].name} added as a rare foil round prize.`);}
      if(roundIndex>=2){state.chips+=1;notes.push('+1 Star Chip (tournament-only prize).');}
      if(roundIndex>=3){const trophy={name:`${def.name} • ${TOURNAMENT_STAGES[roundIndex]} Trophy`,glyph:'🏆',note:`Golden trophy for clearing ${TOURNAMENT_STAGES[roundIndex]} in ${def.name}.`};state.house.trophies.push(trophy);notes.push('Golden trophy added to the Harbor House display shelf.');}
      active.round++;
      if (active.round >= def.rounds.length) {
        const firstTitle = !state.tournaments[def.id].champion;
        state.tournaments[def.id].champion = true;
        state.tournaments[def.id].wins = (state.tournaments[def.id].wins || 0) + 1;
        state.chips += def.prizeChips; notes.push(`+${def.prizeChips} Star Chips (tournament prize).`);
        const prize = coinBonus(def.prizeMoney); state.money += prize; notes.push(`+${prize} duel coins (champion prize).`);
        if (def.prizeCard !== undefined && !state.cards.includes(def.prizeCard)) { state.cards.push(def.prizeCard); notes.push(`${cardPool[def.prizeCard].name} added to your collection.`); }
        if (acquireItem(def.item, true)) notes.push(`${relicById(def.item).name} claimed.`);
        const cheer = state.house.spouse && WIFE_CHEERS[state.house.spouse] ? `${spouseName()} cheers from the front row: ${WIFE_CHEERS[state.house.spouse]}` : '';
        const finalAddress=state.reputation<0?'The finalist lowers their voice: “The shadow follows you. I respect the strength. I’m watching what it asks you to become.”':'The finalist nods: “You earned this without making the people around you pay for the win.”';
        notes.push(`${finalAddress} The Steward raises Ultima’s hand. “${def.name} has a new champion—and the circuit has a new standard to beat!”${cheer ? ` ${cheer}` : ''}`);
        record.history.push({completed:true,at:Date.now(),defeated:[...active.defeated],shadowRounds:[...(active.shadowRounds||[])]});
        state.activeTournament = null;
        save(); updateHud();
        showDuelResult(true, `${def.name} Champion!`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-open-tournaments>TOURNAMENT HUB</button>`);
      } else {
        save(); updateHud();
        const cheer = state.house.spouse && WIFE_CHEERS[state.house.spouse] ? `${spouseName()} calls from the stands: ${WIFE_CHEERS[state.house.spouse]}` : '';
        tournamentIntermission(def.id,notes);
      }
    } else {
      const r=def.rounds[active.round];record.history.push({round:active.round,opponent:r?.name||'Unknown',tactic:ctx.tactic||'clean',won:false,at:Date.now()});
      active.lastLoss=r?.name||'';save();updateHud();
      showDuelResult(false, 'Round held • retry whenever ready', `The entry is already paid and your ${active.defeated.length} earlier win${active.defeated.length===1?'':'s'} remain saved. The current round is unchanged. Yugi says, “We’ll study what happened, then try again.”`, `<button class="primary-button" data-bracket-open="${def.id}">VIEW BRACKET & RETRY</button><button class="secondary-button" data-close>REST HERE</button>`);
    }
  }
  // ---------------------------------------------------------------------------
  // World simulation & third-person renderer
  // ---------------------------------------------------------------------------
  const camera = {x:900, y:1080};
  let vw = 1000, vh = 700, dpr = 1;
  const held = {};
  const joy = {active:false, x:0, y:0};
  const BLOCKERS = [{x:620, y:950, r:52}, {x:1180, y:1020, r:56}];
  const TRAILS = [
    [[620,950],[760,990],[900,1040]],
    [[900,1040],[1050,1045],[1180,1020]],
    [[900,1040],[925,830],[900,600]],
    [[900,1040],[1120,780],[1330,560],[1460,400]],
    [[900,1040],[640,1080],[420,1100]],
    [[900,1040],[1190,1110],[1330,1210]],
    [[900,1040],[660,820],[470,760],[360,470]],
    [[900,1040],[1300,1050],[1820,980]],
    [[1460,400],[1690,470],[1840,520]],
    [[900,1040],[1050,1110],[1420,1100]]
  ];
  function distToSegment(px,py,x1,y1,x2,y2) {
    const dx=x2-x1, dy=y2-y1, l2=dx*dx+dy*dy;
    if (!l2) return Math.hypot(px-x1,py-y1);
    let t=((px-x1)*dx+(py-y1)*dy)/l2; t=Math.max(0,Math.min(1,t));
    return Math.hypot(px-(x1+t*dx), py-(y1+t*dy));
  }
  const TREES = (() => {
    const list=[]; let seed=91;
    const rand=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
    for(let attempt=0; attempt<440 && list.length<62; attempt++){
      const x=200+rand()*1800, y=230+rand()*1040;
      if(((x-1100)/950)**2 + ((y-750)/600)**2 > .86) continue;
      if(npcs.slice(0,16).some(n=>Math.hypot(n.x-x,n.y-y)<95)) continue;
      if(DATE_SPOTS.some(s=>Math.hypot(s.x-x,s.y-y)<78)) continue;
      if(Math.hypot(HOUSE_DEF.x-x,HOUSE_DEF.y-y)<130) continue;
      if(Math.hypot(620-x,950-y)<116) continue;
      if(Math.hypot(1390-x,1280-y)<150) continue;
      if(TRAILS.some(path=>path.some((p,i)=>i<path.length-1 && distToSegment(x,y,p[0],p[1],path[i+1][0],path[i+1][1])<58))) continue;
      if(list.some(t=>Math.hypot(t.x-x,t.y-y)<62)) continue;
      list.push({x,y,r:20+rand()*15, seed:rand()});
    }
    return list;
  })();

  function resize() {
    const r=canvas.getBoundingClientRect();
    if(!r.width || !r.height) return;
    dpr=Math.min(window.devicePixelRatio||1,2);
    vw=r.width; vh=r.height;
    canvas.width=Math.round(vw*dpr); canvas.height=Math.round(vh*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    window.Starfall3D?.resize(vw, vh);
  }
  function isWalkable(x,y) {
    if(((x-1100)/965)**2 + ((y-750)/610)**2 > .93) return false;
    for(const b of BLOCKERS) if(Math.hypot(x-b.x,y-b.y)<b.r) return false;
    for(const t of TREES) if(Math.hypot(x-t.x,y-(t.y+6))<13) return false;
    return true;
  }
  function zoneIdAt(x,y) {
    let best = ZONES[0], bd = Infinity;
    for (const z of ZONES) { const d = Math.hypot(x-z.x,y-z.y); if (d < bd) { bd = d; best = z; } }
    return best.id;
  }
  function zoneAt(x,y) { return ZONE_BY_ID[zoneIdAt(x,y)]?.name || 'STARFALL ISLES'; }
  let activeZoneId = '';
  function showZoneBanner(zone) {
    let el = $('#zoneBanner');
    if (!el) {
      el = document.createElement('div'); el.id = 'zoneBanner'; el.className = 'zone-banner';
      const stage = $('#stage'); if (stage) stage.appendChild(el);
      el.addEventListener('click', () => { clearTimeout(showZoneBanner.timer); el.classList.remove('show'); });
    }
    if (!el) return;
    el.innerHTML = `<span class="zone-glyph" style="color:${zone.color}">${zone.glyph}</span><span class="zone-banner-label">${esc(zone.name)}</span>`;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(showZoneBanner.timer); showZoneBanner.timer = setTimeout(() => el.classList.remove('show'), 2500);
  }
  function syncZone(force=false) {
    const id = zoneIdAt(state.x, state.y), zone = ZONE_BY_ID[id];
    if (!zone || (!force && id === activeZoneId)) return;
    activeZoneId = id;
    if (window.Starfall3D?.setZone) window.Starfall3D.setZone(id);
    if (window.StarfallWorldData) window.StarfallWorldData.activeZone = id;
    if (running) showZoneBanner(zone);
  }
  function fastTravel(id) {
    const z = ZONE_BY_ID[id]; if (!z) return;
    let curtain = $('#fastTravelCurtain');
    if (!curtain) { curtain = document.createElement('div'); curtain.id = 'fastTravelCurtain'; curtain.className = 'fade-curtain'; document.body.appendChild(curtain); }
    curtain.classList.add('show');
    setTimeout(() => {
      state.x = z.spawn.x; state.y = z.spawn.y;
      if (!isWalkable(state.x, state.y)) { state.x = z.x; state.y = z.y; }
      camera.x = state.x; camera.y = state.y;
      closeModal(); save(); updateHud(); refreshLocation(true); syncZone(true); updateHint();
      toast(`Fast travel • ${z.short}`);
      curtain.classList.remove('show');
    }, 260);
  }
  function tracePath(pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length-1;i++){ const xc=(pts[i][0]+pts[i+1][0])/2, yc=(pts[i][1]+pts[i+1][1])/2; ctx.quadraticCurveTo(pts[i][0],pts[i][1],xc,yc); }
    const l=pts[pts.length-1]; ctx.lineTo(l[0],l[1]);
  }
  function drawPerson(x, y, o) {
    const bob = o.bob || 0, scale = o.scale || 1, dir = o.dir || 'down';
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(3,11,12,.36)';
    ctx.beginPath(); ctx.ellipse(0, 19, 22, 8, 0, 0, TAU); ctx.fill();
    if (o.spirit) { ctx.globalAlpha = .86; ctx.shadowColor = o.accent || '#d7c6ff'; ctx.shadowBlur = 22; }
    // legs
    ctx.fillStyle = o.legs || '#26353a';
    ctx.beginPath(); ctx.roundRect(-11, 9, 9, 18, 3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(2, 9, 9, 18, 3); ctx.fill();
    // cape behind
    if (o.cape) {
      ctx.fillStyle = o.cape;
      ctx.beginPath(); ctx.moveTo(-15,-10); ctx.lineTo(-27,12); ctx.lineTo(-14,8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15,-10); ctx.lineTo(27,12); ctx.lineTo(14,8); ctx.closePath(); ctx.fill();
    }
    // torso
    ctx.fillStyle = o.body || '#3e7277';
    ctx.beginPath(); ctx.roundRect(-15, -12, 30, 25, 8); ctx.fill();
    ctx.fillStyle = o.accent || '#e5c777';
    ctx.beginPath(); ctx.roundRect(-4, -11, 8, 21, 2); ctx.fill();
    // arms
    ctx.fillStyle = o.body || '#3e7277';
    ctx.beginPath(); ctx.roundRect(-21, -7, 8, 18, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(13, -7, 8, 18, 4); ctx.fill();
    // neck and head (3/4 third-person proportions)
    ctx.fillStyle = o.skin || '#e8c19a';
    ctx.beginPath(); ctx.roundRect(-4, -18, 8, 8, 3); ctx.fill();
    const hx = dir === 'left' ? -2.5 : dir === 'right' ? 2.5 : 0;
    const hy = dir === 'up' ? -1.5 : 0;
    ctx.beginPath(); ctx.arc(hx, -27 + hy, 11.5, 0, TAU); ctx.fill();
    // hair with directional fringe
    ctx.fillStyle = o.hair || '#49372f';
    ctx.beginPath(); ctx.arc(hx, -31 + hy, 11.8, Math.PI, TAU); ctx.fill();
    ctx.beginPath(); ctx.roundRect(hx-11.5, -32+hy, 23, 7, 3); ctx.fill();
    if (dir === 'left' || dir === 'down') ctx.beginPath(); ctx.roundRect(hx-11.5, -30+hy, 4.5, 10, 2); ctx.fill();
    if (dir === 'right' || dir === 'down') ctx.beginPath(); ctx.roundRect(hx+7, -30+hy, 4.5, 10, 2); ctx.fill();
    // eyes when facing camera/side
    if (dir !== 'up') {
      ctx.fillStyle = '#24312d';
      ctx.beginPath(); ctx.arc(hx + (dir==='right'?1:-4), -27+hy, 1.15, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + (dir==='left'?-1:4), -27+hy, 1.15, 0, TAU); ctx.fill();
    }
    // Ultima age-25 details: defined collar, sleeves, short stubble shadow
    if (o.isUltima) {
      ctx.strokeStyle = 'rgba(237,201,118,.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10,-10); ctx.lineTo(0,-3); ctx.lineTo(10,-10); ctx.stroke();
      ctx.fillStyle = 'rgba(52,37,30,.24)';
      ctx.beginPath(); ctx.ellipse(hx, -21+hy, 6.3, 3.6, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function drawTree(t) {
    ctx.save(); ctx.translate(t.x, t.y);
    ctx.fillStyle = 'rgba(4,15,13,.26)'; ctx.beginPath(); ctx.ellipse(7, 14, t.r*1.08, t.r*.44, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#574a35'; ctx.beginPath(); ctx.roundRect(-4, -4, 8, 21, 3); ctx.fill();
    const g = ctx.createRadialGradient(-t.r*.28, -t.r*.42, 2, 0, -10, t.r);
    g.addColorStop(0, t.seed > .55 ? '#a1ad68' : '#84a25f'); g.addColorStop(.7, t.seed > .3 ? '#4f7952' : '#456e4e'); g.addColorStop(1, '#2d5642');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -10, t.r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(226,230,163,.22)'; ctx.beginPath(); ctx.arc(-t.r*.3, -t.r*.42 - 10, t.r*.34, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawNameTag(x, y, text, color='#f6f0df') {
    ctx.save();
    ctx.font = '700 10px "DM Sans", sans-serif';
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = 'rgba(7,16,18,.72)';
    ctx.beginPath(); ctx.roundRect(x - w/2, y - 9, w, 18, 7); ctx.fill();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + .5);
    ctx.restore();
  }
  function drawShopBuilding(x, y) {
    ctx.save(); ctx.translate(x,y);
    ctx.fillStyle = 'rgba(5,17,16,.35)'; ctx.beginPath(); ctx.ellipse(7, 30, 78, 25, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d8c393'; ctx.beginPath(); ctx.roundRect(-56,-24,112,55,7); ctx.fill();
    ctx.fillStyle = '#5c4536'; ctx.beginPath(); ctx.moveTo(-68,-22); ctx.lineTo(0,-62); ctx.lineTo(68,-22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b96048'; ctx.fillRect(-28,-15,23,37);
    ctx.fillStyle = '#9ccfc0'; ctx.beginPath(); ctx.roundRect(9,-12,31,22,3); ctx.fill();
    ctx.strokeStyle = '#f0e5c4'; ctx.lineWidth = 2; ctx.strokeRect(9,-12,31,22);
    // awning
    for(let i=0;i<6;i++){ ctx.fillStyle = i%2 ? '#e8cc7e' : '#b35f4c'; ctx.beginPath(); ctx.roundRect(-53+i*17,-20,15,9,2); ctx.fill(); }
    ctx.fillStyle = '#ecdfc0'; ctx.beginPath(); ctx.roundRect(-45,-52,90,18,6); ctx.fill();
    ctx.fillStyle = '#2d2b24'; ctx.font = '700 10px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('IVY’S CARD SHOP', 0, -39.5);
    ctx.restore();
  }
  function drawHouseBuilding(x, y) {
    const h = state.house;
    ctx.save(); ctx.translate(x,y);
    ctx.fillStyle = 'rgba(5,16,16,.36)'; ctx.beginPath(); ctx.ellipse(8, 34, 86, 27, 0, 0, TAU); ctx.fill();
    // optional duel wing
    if (h.upgrades.includes('duelWing')) {
      ctx.fillStyle = '#8aa8a2'; ctx.fillRect(43,-10,36,42); ctx.fillStyle = '#5f4437'; ctx.beginPath(); ctx.moveTo(38,-10); ctx.lineTo(61,-39); ctx.lineTo(84,-10); ctx.closePath(); ctx.fill();
    }
    if (h.owned) {
      ctx.fillStyle = '#e2cf9f'; ctx.beginPath(); ctx.roundRect(-61,-28,122,63,8); ctx.fill();
      ctx.fillStyle = '#77513f'; ctx.beginPath(); ctx.moveTo(-72,-27); ctx.lineTo(0,-67); ctx.lineTo(72,-27); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#61412f'; ctx.beginPath(); ctx.roundRect(16,-73,15,25,3); ctx.fill();
      if (h.upgrades.includes('library')) { ctx.fillStyle = '#e8c87e'; ctx.beginPath(); ctx.roundRect(-50,-18,42,26,4); ctx.fill(); ctx.fillStyle = 'rgba(59,72,65,.65)'; for(let i=0;i<4;i++) ctx.fillRect(-44+i*9,-14,6,19); }
      else { ctx.fillStyle = '#83b5aa'; ctx.beginPath(); ctx.roundRect(-44,-16,28,25,3); ctx.fill(); }
      ctx.fillStyle = '#9dcfbe'; ctx.beginPath(); ctx.roundRect(14,-10,33,21,3); ctx.fill(); ctx.strokeStyle = '#f0e5c4'; ctx.lineWidth=2; ctx.strokeRect(14,-10,33,21);
      ctx.fillStyle = '#8f5b43'; ctx.fillRect(-9,-4,20,39);
      if (h.upgrades.includes('garden')) { ctx.fillStyle = '#e8c87a'; for(let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(-60+i*11,-40-Math.sin(i)*4,4,0,TAU); ctx.fill(); } }
      ctx.fillStyle = '#ecdfc0'; ctx.beginPath(); ctx.roundRect(-46,-62,92,18,6); ctx.fill(); ctx.fillStyle = '#2d2b24'; ctx.font = '700 10px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('ULTIMA’S COTTAGE', 0, -49.5);
    } else {
      ctx.fillStyle = '#b8a985'; ctx.beginPath(); ctx.roundRect(-50,-24,100,54,7); ctx.fill();
      ctx.fillStyle = '#6f5a47'; ctx.beginPath(); ctx.moveTo(-60,-23); ctx.lineTo(0,-59); ctx.lineTo(60,-23); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8e6c54'; ctx.fillRect(-9,-3,18,33);
      ctx.fillStyle = '#d6c49b'; ctx.fillRect(-38,-14,24,18);
      ctx.fillStyle = '#ecdfc0'; ctx.beginPath(); ctx.roundRect(-45,-53,90,17,5); ctx.fill(); ctx.fillStyle = '#2d2b24'; ctx.font = '700 9px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('COTTAGE FOR SALE', 0, -41);
    }
    ctx.restore();
  }
  function drawRumorBoard(x,y){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(4,14,16,.35)';ctx.beginPath();ctx.ellipse(0,13,25,8,0,0,TAU);ctx.fill();ctx.fillStyle='#67472e';ctx.fillRect(-3,-6,6,25);ctx.fillStyle='#8d663e';ctx.beginPath();ctx.roundRect(-21,-31,42,29,4);ctx.fill();ctx.strokeStyle='#edc976';ctx.lineWidth=2;ctx.strokeRect(-17,-27,34,21);ctx.fillStyle='#f5e6bc';ctx.font='700 8px sans-serif';ctx.textAlign='center';ctx.fillText('RUMORS',0,-15);ctx.fillStyle='#d6a64e';ctx.beginPath();ctx.arc(0,-35,4+Math.sin(performance.now()/300)*1.2,0,TAU);ctx.fill();ctx.restore();}
  function drawArena() {
    ctx.save(); ctx.translate(1390, 1278);
    ctx.fillStyle = 'rgba(4,14,13,.33)'; ctx.beginPath(); ctx.ellipse(8, 14, 122, 42, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b6a16f'; ctx.beginPath(); ctx.ellipse(0, 0, 112, 34, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e7cc8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 95, 26, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#1f4d4f'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 18, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#eac779'; ctx.font = '700 11px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('CIRCUIT', 0, 4);
    for (let i=0;i<4;i++){ const bx = -98 + i*66; ctx.fillStyle = '#7e3f42'; ctx.beginPath(); ctx.roundRect(bx, -42, 5, 35, 2); ctx.fill(); ctx.fillStyle = i%2?'#e4c77e':'#c86b55'; ctx.beginPath(); ctx.moveTo(bx+5,-42); ctx.lineTo(bx+25,-36); ctx.lineTo(bx+5,-28); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function drawShrine() {
    ctx.save(); ctx.translate(1525, 385);
    ctx.fillStyle = 'rgba(4,13,15,.3)'; ctx.beginPath(); ctx.ellipse(0, 34, 92, 24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6f6355'; ctx.fillRect(-64,-45,17,79); ctx.fillRect(47,-45,17,79);
    ctx.fillStyle = '#84755f'; ctx.beginPath(); ctx.roundRect(-82,-62,164,19,5); ctx.fill();
    ctx.fillStyle = '#4d4263'; ctx.beginPath(); ctx.moveTo(-92,-62); ctx.lineTo(0,-96); ctx.lineTo(92,-62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(181,162,232,.22)'; ctx.beginPath(); ctx.ellipse(0,-24,44,56,0,0,TAU); ctx.fill();
    ctx.fillStyle = '#d6c6f0'; ctx.font = '700 11px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('SHRINE HEIGHTS', 0, 35);
    ctx.restore();
  }
  function drawEstate() {
    ctx.save(); ctx.translate(1880, 456);
    ctx.fillStyle = 'rgba(4,12,14,.36)'; ctx.beginPath(); ctx.ellipse(0, 38, 94, 27, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#72617a'; ctx.beginPath(); ctx.roundRect(-66,-38,132,75,6); ctx.fill();
    ctx.fillStyle = '#362d42'; ctx.beginPath(); ctx.moveTo(-78,-37); ctx.lineTo(-25,-74); ctx.lineTo(28,-44); ctx.lineTo(62,-75); ctx.lineTo(86,-34); ctx.lineTo(70,-22); ctx.lineTo(-64,-22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d2b07a'; for(const wx of [-49,22]){ ctx.beginPath(); ctx.roundRect(wx,-17,27,25,3); ctx.fill(); }
    ctx.fillStyle = '#2b202e'; ctx.fillRect(-9,4,22,33);
    ctx.fillStyle = '#ead7b1'; ctx.font = '700 10px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('OLD ESTATE', 0, 51);
    ctx.restore();
  }
  function drawDocks() {
    ctx.save(); ctx.translate(322, 452);
    ctx.fillStyle = 'rgba(4,12,14,.32)'; ctx.beginPath(); ctx.ellipse(0, 30, 84, 23, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4e4d5e'; ctx.beginPath(); ctx.moveTo(-58,10); ctx.lineTo(-15,-44); ctx.lineTo(30,8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f2631'; ctx.beginPath(); ctx.roundRect(-22,-17,44,42,5); ctx.fill();
    ctx.fillStyle = '#aea1bc'; ctx.font = '700 10px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('SHADOW DOCKS', 0, 43);
    ctx.restore();
  }
  function drawRuins() {
    ctx.save(); ctx.translate(1860, 1030);
    ctx.fillStyle = 'rgba(4,12,14,.33)'; ctx.beginPath(); ctx.ellipse(0, 32, 82, 22, 0, 0, TAU); ctx.fill();
    for (const [px, h, w] of [[-44,55,17],[0,78,19],[45,44,16]]) { ctx.fillStyle = '#5f5668'; ctx.beginPath(); ctx.roundRect(px-w/2, -h+28, w, h, 4); ctx.fill(); ctx.fillStyle = '#7b7085'; ctx.fillRect(px-w/2-3, -h+28, w+6, 9); }
    ctx.fillStyle = '#d6c1d8'; ctx.font = '700 10px "Barlow Condensed", sans-serif'; ctx.textAlign='center'; ctx.fillText('DARK RUINS', 0, 47);
    ctx.restore();
  }
  function drawStarChip(chip, i, t) {
    if (state.chipsFound.includes(i)) return;
    ctx.save(); ctx.translate(chip.x, chip.y + Math.sin(t*2 + i)*3);
    ctx.shadowColor = '#ffe289'; ctx.shadowBlur = 20;
    ctx.fillStyle = '#f7d36f'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff6d2';
    ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(2.2,-2.2); ctx.lineTo(8,0); ctx.lineTo(2.2,2.2); ctx.lineTo(0,8); ctx.lineTo(-2.2,2.2); ctx.lineTo(-8,0); ctx.lineTo(-2.2,-2.2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawDateMarker(spot, t) {
    ctx.save(); ctx.translate(spot.x, spot.y + Math.sin(t*1.5 + spot.x)*2);
    ctx.fillStyle = 'rgba(230,160,173,.16)'; ctx.strokeStyle = 'rgba(238,182,193,.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0b9c4'; ctx.font = '700 16px "DM Sans", sans-serif'; ctx.textAlign='center'; ctx.fillText(spot.glyph, 0, 5);
    ctx.restore();
  }
  function drawWorld(t) {
    if (window.starfall3DEnabled) {
      window.StarfallWorldData.moving = !!(held.ArrowLeft||held.ArrowRight||held.ArrowUp||held.ArrowDown||held.a||held.d||held.w||held.s||joy.active);
      window.Starfall3D.render(t, state, npcs, TREES);
      return;
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,vw,vh);
    const water = ctx.createLinearGradient(0,0,0,vh);
    water.addColorStop(0,'#1a4d5b'); water.addColorStop(.5,'#226b75'); water.addColorStop(1,'#133b50');
    ctx.fillStyle = water; ctx.fillRect(0,0,vw,vh);
    // animated water shimmer
    for(let i=0;i<16;i++){ const y=(i*71 + (t*15)%71); ctx.strokeStyle=`rgba(190,231,210,${.04+(i%3)*.012})`; ctx.lineWidth=2+(i%2); ctx.beginPath(); ctx.ellipse((i*211 + Math.sin(t*.25+i)*35)%Math.max(vw,1), y % Math.max(vh,1), 42+(i%4)*12, 4, .05, 0, TAU); ctx.stroke(); }
    ctx.save();
    ctx.translate(vw/2 - camera.x, vh/2 - camera.y);
    // island
    ctx.fillStyle = 'rgba(2,15,20,.34)'; ctx.beginPath(); ctx.ellipse(1110, 776, 1012, 655, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d2bd87'; ctx.beginPath(); ctx.ellipse(1100, 750, 1010, 652, 0, 0, TAU); ctx.fill();
    const land = ctx.createLinearGradient(200,180,1500,1300);
    land.addColorStop(0,'#79945e'); land.addColorStop(.45,'#53734f'); land.addColorStop(1,'#3f614e');
    ctx.fillStyle = land; ctx.beginPath(); ctx.ellipse(1100, 750, 984, 630, 0, 0, TAU); ctx.fill();
    // meadow patches
    for(let i=0;i<38;i++){ const x=220+(i*197%1760), y=220+(i*131%1060); if(((x-1100)/960)**2+((y-750)/600)**2>1) continue; ctx.fillStyle=i%3===0?'rgba(192,191,123,.075)':'rgba(22,56,46,.10)'; ctx.beginPath(); ctx.ellipse(x,y,36+(i%5)*11,17+(i%4)*7, Math.sin(i)*.3, 0, TAU); ctx.fill(); }
    // paths
    ctx.lineCap='round'; ctx.lineJoin='round';
    for(const w of [[48,'rgba(31,42,33,.28)'],[36,'#b7a373'],[24,'#d1bc8d']]) { ctx.strokeStyle=w[1]; ctx.lineWidth=w[0]; for(const pts of TRAILS){ tracePath(pts); ctx.stroke(); } }
    // scattered flowers/stones
    for(let i=0;i<74;i++){ const x=170+(i*137%1860), y=210+(i*83%1110); if(((x-1100)/950)**2+((y-750)/595)**2>1) continue; if(TRAILS.some(p=>p.some((q,j)=>j<p.length-1&&distToSegment(x,y,q[0],q[1],p[j+1][0],p[j+1][1])<25))) continue; if(i%2===0){ ctx.fillStyle=i%4===0?'#ead38e':'#da9d86'; ctx.beginPath(); ctx.arc(x,y,2.2,0,TAU); ctx.fill(); } else { ctx.fillStyle='rgba(205,199,158,.4)'; ctx.beginPath(); ctx.ellipse(x,y,5,3,.4,0,TAU); ctx.fill(); } }
    // buildings
    drawShopBuilding(620,950); drawRumorBoard(760,1010); drawHouseBuilding(HOUSE_DEF.x,HOUSE_DEF.y); drawArena(); drawShrine(); drawEstate(); drawDocks(); drawRuins();
    // markers
    for(let i=0;i<CHIPS.length;i++) drawStarChip(CHIPS[i], i, t);
    for(const s of DATE_SPOTS){ drawDateMarker(s, t); if(Math.hypot(s.x-state.x,s.y-state.y)<190) drawNameTag(s.x, s.y+32, s.name, '#f3c6ce'); }
    // depth sorted entities
    const drawables = [];
    for(const n of npcs) drawables.push({y:n.y, type:'npc', n});
    drawables.push({y:state.y, type:'player'});
    for(const tr of TREES) drawables.push({y:tr.y, type:'tree', tr});
    drawables.sort((a,b)=>a.y-b.y);
    for(const item of drawables){
      if(item.type==='tree'){ drawTree(item.tr); continue; }
      if(item.type==='player'){
        const moving = !!(held.ArrowLeft||held.ArrowRight||held.ArrowUp||held.ArrowDown||held.a||held.d||held.w||held.s||joy.active);
        const bob = moving ? Math.sin(t*11)*1.4 : Math.sin(t*2)*.7;
        drawPerson(state.x, state.y, {isUltima:true, dir:state.dir, bob, scale:1.16, body:'#275f68', accent:'#e5c777', cape:'#b78f4d', hair:'#47352d', skin:'#e6bf97', legs:'#223035'});
        drawNameTag(state.x, state.y - 62, 'ULTIMA • 25', '#f5e5c6');
        continue;
      }
      const n = item.n;
      const r = n.partner ? state.relationships[n.partner] : null;
      const spirit = !!n.spirit && !(r && r.incarnated);
      const bob = Math.sin(t*1.8 + n.x*.01)*1.15;
      const dir = n.x < state.x ? 'right' : 'left';
      drawPerson(n.x, n.y, {bob, dir, scale: .98, body:n.color, accent:n.partner?'#f2d9c0':'#e6d9bd', hair:n.id==='mai'?'#7b4a3e':n.id==='yugi'?'#2f2c4a':n.id==='tea'?'#5b4638':n.id==='whimsy'?'#f4b3c3':n.id==='necrova'?'#9bbdb4':'#4d3b31', skin:'#ebc6a2', legs:'#2b3438', spirit});
      if(spirit){ ctx.save(); ctx.globalAlpha=.55; ctx.strokeStyle=n.color; ctx.lineWidth=1.4; ctx.beginPath(); ctx.ellipse(n.x,n.y+4,22,7,t*0.4,0,TAU); ctx.stroke(); ctx.restore(); }
      if(Math.hypot(n.x-state.x,n.y-state.y)<570 || n.partner) drawNameTag(n.x, n.y - 59, n.shadowTier?'☠ '+n.name.toUpperCase():n.name, n.partner?'#f0c7cf':n.shadowTier?'#d0b2d0':'#f4ecd9');
    }
    // ambient fireflies / motes
    for(let i=0;i<26;i++){ const fx=260+(i*211%1680), fy=260+(i*167%960)+Math.sin(t*.7+i)*12; if(((fx-1100)/960)**2+((fy-750)/600)**2>1) continue; const a=.22+.2*Math.sin(t*1.7+i); ctx.fillStyle=`rgba(245,224,150,${a})`; ctx.beginPath(); ctx.arc(fx,fy,1.5,0,TAU); ctx.fill(); }
    ctx.restore();
    // screen-space atmospheric warmth
    const glow = ctx.createRadialGradient(vw*.5,vh*.36,10,vw*.5,vh*.36,Math.max(vw,vh)*.72);
    glow.addColorStop(0,'rgba(255,230,170,.055)'); glow.addColorStop(1,'rgba(4,12,15,0)');
    ctx.fillStyle=glow; ctx.fillRect(0,0,vw,vh);
  }
  let nextLivingAt = 38;
  function checkLivingWorld(t) {
    if (!running || modalOpen() || duel || t < nextLivingAt) return;
    nextLivingAt = t + 48 + Math.random() * 36;
    const pool = LIVING_EVENTS.filter(e => e.zone === activeZoneId);
    const ev = pool[Math.floor(Math.random() * pool.length)] || LIVING_EVENTS[0];
    const partner = tournamentPartnerName();
    const body = ev.body(state.reputation, partner);
    if (window.StarfallWorldData) window.StarfallWorldData.crowdMood = state.reputation < 0 ? 'wary' : state.reputation > 0 ? 'cheer' : 'curious';
    let buttons = '<button class="secondary-button" data-close>ENJOY THE MOMENT</button>';
    if (ev.id === 'nightMerchant') buttons = `<button class="secondary-button" data-close>PASS BY</button><button class="primary-button" data-living-accept="nightMerchant" ${state.money<120?'disabled':''}>BUY FOIL CARD • ◈ 120</button>`;
    else if (ev.id === 'scenicWalk' && partner) buttons = `<button class="secondary-button" data-close>NOT NOW</button><button class="primary-button" data-living-accept="scenicWalk">SHARE THE WALK WITH ${esc(partner.toUpperCase())}</button>`;
    else if (ev.id === 'streetDuel') buttons = `<button class="secondary-button" data-close>WATCH FROM THE SIDE</button><button class="primary-button" data-living-accept="streetDuel">REFEREE THE DUEL • +15 ◈</button>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">LIVING WORLD • ${esc((ZONE_BY_ID[activeZoneId] || ZONES[0]).short)}</div><h2>${esc(ev.title)}</h2><p class="modal-sub">${esc(body)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="consent-note">${state.reputation<0?'Townsfolk remember Ultima’s ruthless choices and keep their distance.':'The harbor remembers the choices Ultima has made and greets him warmly.'}</div><div class="duel-actions">${buttons}</div>`, 'small');
  }
  function acceptLivingEvent(id) {
    if (id === 'nightMerchant') {
      if (state.money < 120) return;
      state.money -= 120;
      const card = 24;
      if (!state.cards.includes(card)) state.cards.push(card);
      state.foilCards = state.foilCards || []; if (!state.foilCards.includes(card)) state.foilCards.push(card);
      save(); updateHud(); closeModal();
      toast('Rare pier foil added to your collection');
    } else if (id === 'scenicWalk') {
      closeModal();
      if (state.house.spouse) openPostgameDate('starlightOverlook');
      else toast(`${tournamentPartnerName()} walks the overlook with Ultima, talking about the road ahead.`);
    } else if (id === 'streetDuel') {
      state.money += 15; save(); updateHud(); closeModal();
      toast(state.reputation<0?'The crowd quiets as Ultima calls the match. +15 Duel Coins':'The crowd cheers a clean call. +15 Duel Coins');
    }
  }
  function zoneExits() {
    const z = ZONE_BY_ID[activeZoneId] || ZONES[0];
    return z.links.map(id => {
      const o = ZONE_BY_ID[id];
      return {x:(z.x+o.x)/2, y:(z.y+o.y)/2, to:id, color:o.color};
    });
  }
  function drawMini() {
    const m = miniCtx, W = 176, H = 120;
    const px = x => x / WORLD_W * W, py = y => y / WORLD_H * H;
    const active = ZONE_BY_ID[activeZoneId] || ZONES[0];
    m.clearRect(0,0,W,H);
    m.fillStyle = '#0f2833'; m.fillRect(0,0,W,H);
    // Active zone radar disc and zone boundary ring.
    const cx = px(active.x), cy = py(active.y), rx = px(active.r) - px(0), ry = py(active.r) - py(0);
    const zg = m.createRadialGradient(cx,cy,4,cx,cy,Math.max(rx,ry));
    zg.addColorStop(0, 'rgba(90,158,132,.42)'); zg.addColorStop(1, 'rgba(23,62,71,0)');
    m.fillStyle = zg; m.beginPath(); m.ellipse(cx,cy,rx,ry,0,0,TAU); m.fill();
    m.strokeStyle = active.color; m.globalAlpha = .55; m.lineWidth = 1;
    m.beginPath(); m.ellipse(cx,cy,rx,ry,0,0,TAU); m.stroke(); m.globalAlpha = 1;
    // Quest / story markers, exits, NPCs, date spots, chips.
    for (const ev of activeStoryEvents()) {
      const s = storySpotFor(ev); if (!s) continue;
      m.fillStyle = '#ffe27a'; m.beginPath(); m.arc(px(s.x),py(s.y),3.2,0,TAU); m.fill();
    }
    for (const e of zoneExits()) {
      m.strokeStyle = e.color; m.lineWidth = 1.5;
      m.beginPath(); m.arc(px(e.x),py(e.y),3.2,0,TAU); m.stroke();
      m.beginPath(); m.moveTo(px(state.x),py(state.y)); m.lineTo(px(e.x),py(e.y)); m.globalAlpha = .25; m.stroke(); m.globalAlpha = 1;
    }
    m.fillStyle = '#94d1b9'; m.beginPath(); m.arc(px(1180),py(1020),3,0,TAU); m.fill();
    m.fillStyle = '#f3d277'; m.beginPath(); m.arc(px(760),py(1010),3,0,TAU); m.fill();
    m.fillStyle = '#e6a0ad'; for(const s of DATE_SPOTS){ m.beginPath(); m.arc(px(s.x),py(s.y),2,0,TAU); m.fill(); }
    for(const n of npcs){ m.fillStyle = n.shadowTier ? '#b8a5d0' : n.partner ? '#f0bfca' : '#f1a98b'; m.beginPath(); m.arc(px(n.x),py(n.y), zoneIdAt(n.x,n.y)===activeZoneId?2.6:1.5,0,TAU); m.fill(); }
    for(let i=0;i<CHIPS.length;i++) if(!state.chipsFound.includes(i)){ m.fillStyle = '#f3d277'; m.beginPath(); m.arc(px(CHIPS[i].x),py(CHIPS[i].y),1.8,0,TAU); m.fill(); }
    const pulse = 2.6 + Math.sin(performance.now()/300)*.8;
    m.fillStyle = '#fff6d8'; m.beginPath(); m.arc(px(state.x),py(state.y),pulse,0,TAU); m.fill();
    m.strokeStyle = 'rgba(255,255,255,.65)'; m.lineWidth = 1; m.stroke();
    m.fillStyle = 'rgba(10,20,22,.72)'; m.font = '700 8px "Barlow Condensed",sans-serif';
    m.fillText(active.short, 6, 12);
  }
  // ---------------------------------------------------------------------------
  // Interaction, input, events, and startup
  // ---------------------------------------------------------------------------
  let running = false;
  let lastZone = '';
  let lastHint = '';
  let hintTimer = 0;
  let saveTimer = 0;
  const npcHomes = new Map();
  npcs.forEach((n, i) => {
    npcHomes.set(n.id, {x:n.x, y:n.y, phase:i*1.37 + (n.x % 7)*.3, speed:.34 + (i % 4)*.06});
  });

  const NPC_SCHEDULES = {
    tea:[[900,600],[450,1160],[900,1080]],
    serenity:[[560,690],[450,1160],[760,1270]],
    mai:[[470,760],[1390,1278],[760,1270]],
    ishizu:[[1770,700],[1525,385],[1150,520]],
    rebecca:[[1150,1040],[620,950],[820,350],[1180,1020]],
    vivian:[[1500,1100],[1180,1020],[1390,1278]],
    darkmagician:[[1460,340],[900,1080],[1525,385]]
  };
  function updateNpcs(t) {
    for (const n of npcs) {
      const h = npcHomes.get(n.id);
      // Each NPC keeps a living, non-time-gated routine around their post.
      n.x = h.x + Math.cos(t * h.speed + h.phase) * 12;
      n.y = h.y + Math.sin(t * h.speed * .8 + h.phase) * 7;
      const route = NPC_SCHEDULES[n.id];
      if (route && !npcStoryEvent(n.id)) {
        const cycleT = (t / 150 + h.phase) % route.length;
        const i = Math.floor(cycleT), f = cycleT - i;
        const ease = f < .15 ? f / .15 : f > .85 ? (1 - f) / .15 : 1;
        const a = route[i], b = route[(i + 1) % route.length];
        n.x = a[0] + (b[0] - a[0]) * ease;
        n.y = a[1] + (b[1] - a[1]) * ease;
      }
    }
  }

  function refreshLocation(force=false) {
    syncZone(force);
    const z = zoneAt(state.x, state.y);
    if (!force && z === lastZone) return;
    lastZone = z;
    const loc = $('#locationName'), miniLoc = $('#miniLocation'), chap = $('#chapterName');
    if (loc) loc.textContent = z;
    if (miniLoc) miniLoc.textContent = z;
    if (chap) {
      const next = campaign.find(q => !q.done());
      chap.textContent = next ? `CHAPTER ${next.chapter} • ${next.kind}` : 'FREE ROAM • THE ISLES REMEMBER';
    }
  }

  function nearestTarget() {
    let best = null;
    const consider = (dist, max, obj) => {
      if (dist > max) return;
      if (!best || dist < best.dist || (obj.priority && dist <= best.dist + 2)) best = Object.assign({dist}, obj);
    };
    for (const ev of activeStoryEvents()) {
      const s = storySpotFor(ev);
      if (!s) continue;
      const dist = Math.hypot(s.x - state.x, s.y - state.y);
      consider(dist, 92, {type:'story', id:ev.id, label:s.label, priority:true});
    }
    for (const n of npcs) {
      // When an unlocked story beat is anchored to this NPC, the story prompt
      // takes precedence even as the NPC wanders around their post.
      if (npcStoryEvent(n.id)) continue;
      const dist = Math.hypot(n.x - state.x, n.y - state.y);
      let label = `Talk to ${n.name}`;
      if (n.partner) label = `Spend time with ${n.name}`;
      else if (n.shadowTier) label = `Face ${n.name}`;
      else if (n.steward) label = 'Visit the Tournament Steward';
      else if (n.shop) label = 'Talk to Ivy or browse her shop';
      consider(dist, 84, {type:'npc', id:n.id, label});
    }
    consider(Math.hypot(620 - state.x, 964 - state.y), 96, {type:'shop', label:'Browse Ivy’s Card Shop'});
    consider(Math.hypot(760 - state.x, 1010 - state.y), 98, {type:'rumor', label:'Read Harbor Rumors & Side Quests', priority:true});
    consider(Math.hypot(HOUSE_DEF.x - state.x, HOUSE_DEF.y + 20 - state.y), 106, {type:'house', label: state.house.owned ? 'Enter your cottage' : 'Inspect the cottage for sale'});
    consider(Math.hypot(1390 - state.x, 1278 - state.y), 92, {type:'tournament', label:'Enter the Tournament Grounds'});
    consider(Math.hypot(1360 - state.x, 1240 - state.y), 74, {type:'tagLadder', label:'Enter the 2v2 Tag-Team Championship Ladder', priority:true});
    for (const s of DATE_SPOTS) {
      const dist = Math.hypot(s.x - state.x, s.y - state.y);
      consider(dist, 64, {type:'date', id:s.id, label:`Visit ${s.name}`});
    }
    return best;
  }

  function interact() {
    if (!running || modalOpen() || duel) return;
    const t = nearestTarget();
    if (!t) {
      toast('Nothing close by. Follow the paths to find duelists, Ivy’s shop, your cottage, and date spots.');
      return;
    }
    sfx('open');
    if (t.type === 'story') { sfx('page'); openStoryEvent(t.id); }
    else if (t.type === 'npc') openNpc(npcById(t.id));
    else if (t.type === 'shop') showShop();
    else if (t.type === 'rumor') openRumorBoard();
    else if (t.type === 'house') openHouse();
    else if (t.type === 'tournament') showTournamentHub();
    else if (t.type === 'tagLadder') openTagLadder();
    else if (t.type === 'date') openDateSpot(DATE_SPOTS.find(s => s.id === t.id));
  }

  function updateHint() {
    const pill = $('#hintPill'), touchBtn = $('#touchAction');
    if (!pill) return;
    if (!running || modalOpen() || duel) {
      pill.hidden = true;
      lastHint = '';
      return;
    }
    const t = nearestTarget();
    if (!t) {
      pill.hidden = true;
      lastHint = '';
      if (touchBtn) touchBtn.textContent = 'LOOK';
      return;
    }
    pill.hidden = false;
    if (t.label !== lastHint) {
      lastHint = t.label;
      const touch = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
      pill.innerHTML = `${touch?'':'<kbd>E</kbd>'}<span>${esc(t.label)}</span>`;
    }
    if (touchBtn) {
      touchBtn.textContent = t.type === 'story' ? 'STORY'
        : t.type === 'npc' ? (npcById(t.id)?.partner ? 'TALK' : 'TALK')
        : t.type === 'shop' ? 'SHOP'
        : t.type === 'house' ? 'HOME'
        : t.type === 'tournament' ? 'CIRCUIT'
        : 'VISIT';
    }
  }

  function movePlayer(dt) {
    if (!running || modalOpen() || duel) return;
    let dx = 0, dy = 0;
    if (held.a || held.ArrowLeft) dx -= 1;
    if (held.d || held.ArrowRight) dx += 1;
    if (held.w || held.ArrowUp) dy -= 1;
    if (held.s || held.ArrowDown) dy += 1;
    if (joy.active) { dx += joy.x; dy += joy.y; }
    const mag = Math.hypot(dx, dy);
    if (mag < 0.08) return;
    const nx = dx / mag, ny = dy / mag;
    if (Math.abs(nx) > Math.abs(ny)) state.dir = nx > 0 ? 'right' : 'left';
    else state.dir = ny > 0 ? 'down' : 'up';
    const speed = 255;
    const tx = state.x + nx * speed * dt;
    const ty = state.y + ny * speed * dt;
    if (isWalkable(tx, state.y)) state.x = tx;
    if (isWalkable(state.x, ty)) state.y = ty;
    state.x = Math.max(40, Math.min(WORLD_W - 40, state.x));
    state.y = Math.max(40, Math.min(WORLD_H - 40, state.y));
  }

  function checkChips() {
    for (let i = 0; i < CHIPS.length; i++) {
      if (state.chipsFound.includes(i)) continue;
      const c = CHIPS[i];
      if (Math.hypot(c.x - state.x, c.y - state.y) < 38) {
        state.chipsFound.push(i);
        state.chips += 1;
        sfx('chip');
        toast(`Star Chip recovered — ${state.chips} total. Star Chips are for tournament entry only.`);
        updateHud();
        save();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Sound effects
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  function ensureAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (err) { audioCtx = null; }
    return audioCtx;
  }
  function sfx(kind='click') {
    if (state.muted) return;
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const map = {
        click:[440,.05,'triangle',.03], open:[620,.07,'sine',.035], page:[520,.045,'sine',.022],
        buy:[760,.09,'triangle',.045], chip:[980,.14,'sine',.055], duel:[220,.15,'sawtooth',.03],
        win:[660,.20,'triangle',.055], lose:[150,.25,'sawtooth',.045]
      };
      const [freq, dur, type, vol] = map[kind] || map.click;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.value = 0;
      g.gain.linearRampToValueAtTime(vol, ac.currentTime + .012);
      g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + dur + .02);
    } catch (err) {}
  }
  function syncSoundButton() {
    const btn = $('#soundButton');
    if (!btn) return;
    btn.textContent = state.muted ? '♪' : '♫';
    btn.title = state.muted ? 'Sound off' : 'Sound on';
    btn.style.opacity = state.muted ? '.5' : '1';
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------
  const keyName = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  function setupKeyboard() {
    window.addEventListener('keydown', e => {
      const key = keyName(e);
      if (key === 'Escape') {
        if (modalOpen() && !duel) closeModal();
        return;
      }
      if (!running) return;
      if (key === 'e') {
        if (!e.repeat && !modalOpen() && !duel) interact();
        return;
      }
      if (['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)) {
        if (!modalOpen() && !duel) {
          held[key] = true;
          e.preventDefault();
        }
      }
    });
    window.addEventListener('keyup', e => { held[keyName(e)] = false; });
    window.addEventListener('blur', () => {
      Object.keys(held).forEach(k => { held[k] = false; });
      joy.active = false; joy.x = 0; joy.y = 0;
      const knob = $('#joystickKnob'); if (knob) knob.style.transform = 'translate(0px, 0px)';
    });
  }

  function setupJoystick() {
    const el = $('#joystick'), knob = $('#joystickKnob');
    if (!el || !knob) return;
    let pid = null, cx = 0, cy = 0, radius = 40;
    const move = e => {
      if (pid === null || e.pointerId !== pid) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > radius) { dx = dx / len * radius; dy = dy / len * radius; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      joy.active = true;
      joy.x = dx / Math.max(radius, 1);
      joy.y = dy / Math.max(radius, 1);
    };
    const end = e => {
      if (pid === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== pid) return;
      pid = null; joy.active = false; joy.x = 0; joy.y = 0;
      knob.style.transform = 'translate(0px, 0px)';
    };
    el.addEventListener('pointerdown', e => {
      if (pid !== null || !running || modalOpen() || duel) return;
      pid = e.pointerId;
      const r = el.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      radius = Math.max(28, r.width * .34);
      try { el.setPointerCapture(pid); } catch (err) {}
      move(e);
      e.preventDefault();
    });
    el.addEventListener('pointermove', e => {
      if (pid !== null && e.pointerId === pid) { move(e); e.preventDefault(); }
    });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  }

  // ---------------------------------------------------------------------------
  // Start screen, settings reset, chip help
  // ---------------------------------------------------------------------------
  function syncStartScreen() {
    $$('.diff-button').forEach(b => b.classList.toggle('active', b.getAttribute('data-difficulty') === selectedDifficulty));
    const cont = $('#continueButton');
    if (cont) cont.hidden = !hasSave;
  }

  function startGame(useSave) {
    const loaded = useSave ? loadGame() : null;
    if (useSave && loaded) state = loaded;
    else {
      state = freshState();
      state.difficulty = DIFFICULTIES[selectedDifficulty] ? selectedDifficulty : 'standard';
    }
    state.started = true;
    if (!isWalkable(state.x, state.y)) { state.x = 900; state.y = 1080; state.dir = 'down'; }
    camera.x = state.x; camera.y = state.y;
    running = true; duel = null; pendingDeckSwitch = null;
    if (window.StarfallWorldData) window.StarfallWorldData.tagPartner = '';
    lastZone = ''; lastHint = ''; saveTimer = 0;
    const start = $('#startScreen');
    if (start) start.hidden = true;
    backdrop.hidden = true;
    ensureAudio();
    syncSoundButton();
    resize();
    updateHud();
    refreshLocation(true);
    updateHint();
    save();
    sfx('open');
    toast(useSave ? 'Welcome back to Starfall Isles, Ultima.' : 'The harbor awaits, Ultima. Find Yugi near the square.');
  }

  function openResetConfirm() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">ERASE SAVE • PERMANENT</div><h2>Start over from the beginning?</h2><p class="modal-sub">This erases every chapter, relationship, home upgrade, relic, card, coin, and Star Chip stored in this browser. It cannot be undone.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="duel-actions"><button class="secondary-button" data-close>KEEP MY SAVE</button><button class="danger-button" data-reset-confirm>ERASE EVERYTHING & RETURN TO TITLE</button></div>`, 'small');
  }
  function resetSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (err) {}
    hasSave = false;
    state = freshState();
    selectedDifficulty = 'standard';
    running = false;
    duel = null; pendingDeckSwitch = null;
    closeModal();
    syncStartScreen();
    syncSoundButton();
    updateHud();
    refreshLocation(true);
    const start = $('#startScreen');
    if (start) start.hidden = false;
    toast('Save erased. A new journey can begin.');
  }

  function showChipHelp() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">TWO CURRENCIES • KEPT SEPARATE</div><h2>Star Chips & Duel Coins</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="choice-grid">
        <div class="choice-button neutral"><b>STAR CHIPS ✦ — TOURNAMENTS ONLY</b>Found in Star Chip caches across the isle and awarded as tournament prizes. Spent only to enter the three Starfall Circuit tournaments. Never used for cards, gifts, rings, or your home.<small>Current: ${state.chips} Star Chips • ${state.chipsFound.length}/${CHIPS.length} caches found.</small></div>
        <div class="choice-button good"><b>DUEL COINS ◈ — EVERYDAY ECONOMY</b>Earned from world duels, tournament rounds and championships, and Shadow Game victories. Spent at Ivy’s shop on cards, gifts, and rings, and on the cottage and its upgrades.<small>Current: ${state.money} duel coins.</small></div>
      </div>
      <p class="consent-note">Difficulty can be changed outside duels from Settings. It scales opponent LP and ATK, reward payouts, and Shadow Game penalties.</p>
      <div class="duel-actions"><button class="secondary-button" data-close>GOT IT</button></div>`, 'small');
  }

  function newJourneyButtons(extra='') {
    return `<div class="duel-actions"><button class="secondary-button" data-close>KEEP EXISTING SAVE</button><button class="primary-button" data-newgame-confirm data-fresh-start>FRESH START • BEGIN NEW JOURNEY</button>${state.crest?`<button class="secondary-button" data-newgame-plus>NEW GAME+ • KEEP TRUE CREST</button>`:''}${extra}</div>`;
  }
  function openNewGameConfirm() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">NEW JOURNEY • FRESH START / NEW GAME+</div><h2>Begin a new journey?</h2><p class="modal-sub">A saved journey already exists in this browser. Starting a new one replaces that save, resets the active chapter to Chapter 1 (Starfall Island Tournament), and launches Ultima into Crescent Harbor.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <p class="consent-note">Selected difficulty for the new journey: <b>${esc(DIFFICULTIES[selectedDifficulty]?.name || 'Standard')}</b>. ${state.crest?'New Game+ keeps the True Duelist’s Crest and increments your NG+ clear count.':''}</p>
      ${newJourneyButtons()}`, 'small');
  }
  function openJournalNewJourney() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SETTINGS / JOURNAL • BACKUP TRIGGER</div><h2>Reset / Start New Journey</h2><p class="modal-sub">Use this if the title screen was bypassed. Fresh Start begins Chapter 1 in Crescent Harbor and saves immediately.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${newJourneyButtons('<button class="danger-button" data-reset-save>ERASE SAVE & RETURN TO TITLE</button>')}`, 'small');
  }
  function startNewJourney(ngPlus=false) {
    const keepCrest = ngPlus && !!state.crest;
    const bonus = keepCrest ? (state.ngPlus || 0) + 1 : 0;
    startGame(false);
    if (keepCrest) { state.ngPlus = bonus; state.crest = true; save(); }
  }

  // Touchscreens sometimes suppress synthesized click events; bind both.
  function bindStartAction(el, handler) {
    if (!el || el.dataset.startBound === '1') return;
    el.dataset.startBound = '1';
    const fire = e => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      const now = Date.now();
      if (now - (el.lastStartFire || 0) < 400) return;
      el.lastStartFire = now;
      handler();
    };
    el.addEventListener('click', fire);
    el.addEventListener('touchend', fire, {passive:false});
  }
  function bindNewJourneyActions() {
    const newBtn = $('#newGameButton');
    if (newBtn) bindStartAction(newBtn, () => { sfx('click'); if (hasSave) openNewGameConfirm(); else startGame(false); });
    $$('[data-newgame-confirm],[data-fresh-start],[data-newgame-plus]').forEach(el => {
      bindStartAction(el, () => startNewJourney(el.hasAttribute('data-newgame-plus')));
    });
    $$('[data-reset-confirm]').forEach(el => bindStartAction(el, () => resetSave()));
  }

  // ---------------------------------------------------------------------------
  // Event wiring
  // ---------------------------------------------------------------------------
  function setupButtons() {
    const questCollapse = $('#questCollapse'), questCard = $('.quest-card');
    if (questCollapse && questCard) questCollapse.addEventListener('click', e => {
      e.stopPropagation();
      const collapsed = questCard.classList.toggle('collapsed');
      questCollapse.textContent = collapsed ? '+' : '−';
      questCollapse.setAttribute('aria-expanded', String(!collapsed));
      questCollapse.setAttribute('aria-label', collapsed ? 'Expand quest tracker' : 'Collapse quest tracker');
    });
    const worldMapBtn = $('#worldMapButton');
    if (worldMapBtn) worldMapBtn.addEventListener('click', () => { sfx('open'); showMap(); });
    const mapBtn = $('#mapButton');
    if (mapBtn) mapBtn.addEventListener('click', () => { sfx('open'); showMap(); });
    const expand = $('#expandMap');
    if (expand) expand.addEventListener('click', () => { sfx('open'); showMap(); });
    const setBtn = $('#settingsButton');
    if (setBtn) setBtn.addEventListener('click', () => { sfx('open'); showSettings(); });
    const sndBtn = $('#soundButton');
    if (sndBtn) sndBtn.addEventListener('click', () => {
      state.muted = !state.muted;
      syncSoundButton();
      if (!state.muted) sfx('open');
      save();
    });
    const chipHelp = $('#chipHelp');
    if (chipHelp) chipHelp.addEventListener('click', e => { e.stopPropagation(); sfx('open'); showChipHelp(); });
    const cont = $('#continueButton');
    if (cont) bindStartAction(cont, () => startGame(true));
    bindNewJourneyActions();
    const touchBtn = $('#touchAction');
    if (touchBtn) touchBtn.addEventListener('click', () => interact());
    const brand = document.querySelector('.brand');
    if (brand) brand.addEventListener('click', e => {
      e.preventDefault();
      if (running && !duel) { sfx('open'); showMap(); }
    });
  }

  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    // Start screen difficulty buttons
    const diffBtn = t.closest('[data-difficulty]');
    if (diffBtn && !running) {
      selectedDifficulty = diffBtn.getAttribute('data-difficulty');
      syncStartScreen();
      sfx('click');
      return;
    }

    // Backdrop click closes modals unless a duel is in progress
    if (t === backdrop) {
      if (!duel) closeModal();
      return;
    }

    const elWith = attr => t.closest(`[${attr}]`);
    const has = attr => !!elWith(attr);
    const get = attr => { const el = elWith(attr); return el ? el.getAttribute(attr) : null; };

    if (has('data-close')) {
      if (!duel) closeModal();
      return;
    }

    if (has('data-panel')) {
      const panel = get('data-panel');
      sfx('click');
      if (panel === 'world') closeModal();
      else if (panel === 'journal') showJournal();
      else if (panel === 'collection') showCollection();
      else if (panel === 'relics') showRelics();
      else if (panel === 'tournaments') showTournamentHub();
      return;
    }

    if (has('data-newgame-confirm')||has('data-fresh-start')||has('data-newgame-plus')) { startNewJourney(has('data-newgame-plus')); return; }
    if (has('data-reset-journey')) { sfx('open'); openJournalNewJourney(); return; }

    if (has('data-difficulty-set')) {
      const id = get('data-difficulty-set');
      if (DIFFICULTIES[id]) {
        state.difficulty = id; save(); updateHud(); sfx('click');
        toast(`${DIFFICULTIES[id].name} difficulty set`);
        showSettings();
      }
      return;
    }
    if (has('data-reset-save')) { openResetConfirm(); return; }
    if (has('data-reset-confirm')) { resetSave(); return; }

    if (has('data-duel-switch')) { forceDeckSwitch(); return; }
    if (has('data-duel')) {
      const id = get('data-duel');
      const npc = npcById(id);
      if (!npc) return;
      sfx('duel');
      const opts = has('data-friendly') ? {context:{type:'normal', npcId:id, friendlyPegasus:true}} : {};
      launchDuel(npc, opts);
      return;
    }
    if (has('data-ceremonial-duel')) {
      sfx('page');
      openCeremonialPrompt();
      return;
    }
    if (has('data-ceremonial-start')) {
      closeModal();
      sfx('duel');
      beginDuel(npcById('yugi'), {context:{type:'ceremonial', npcId:'yugi'}});
      return;
    }
    if (has('data-yugi-choice')) { sfx('page'); resolveYugiChoice(get('data-yugi-choice')); return; }
    if (has('data-heroine-open')) { sfx('open'); openHeroineBond(get('data-heroine-open')); return; }
    if (has('data-heroine-quest')) { sfx('page'); resolveHeroineQuest(get('data-heroine-quest')); return; }
    if (has('data-heroine-response')) { sfx('page'); resolveHeroineResponse(get('data-heroine-response'),get('data-response')); return; }
    if (has('data-heroine-scene')) { sfx('page'); resolveHeroineScene(get('data-heroine-scene'),get('data-scene')); return; }
    if (has('data-open-story')) { sfx('page'); openStoryEvent(get('data-open-story')); return; }
    if (has('data-story-choice')) {
      sfx('page');
      chooseStoryOption(get('data-story-choice'), Number(get('data-beat')), get('data-key'));
      return;
    }
    if (has('data-story-next')) {
      sfx('page');
      advanceStory(get('data-story-next'), Number(get('data-beat')), get('data-replay') === '1');
      return;
    }
    if (has('data-story-duel')) { startStoryDuel(get('data-story-duel')); return; }
    if (has('data-story-back')) {
      sfx('page');
      openStoryEvent(get('data-story-back'), Number(get('data-beat')));
      return;
    }
    if (has('data-story-replay')) { sfx('page'); openStoryEvent(get('data-story-replay'), 0, {replay:true}); return; }
    if (has('data-shadow-accept')) {
      const id = get('data-shadow-accept');
      sfx('duel');
      launchDuel(npcById(id), {context:{type:'shadow', npcId:id}});
      return;
    }
    if (has('data-shadow-consent')) {
      const npc = npcById(get('data-shadow-consent'));
      if (npc) openShadowConsent(npc);
      return;
    }
    if (has('data-relic-duel')) { openRelicDuelConsent(get('data-relic-duel')); return; }
    if (has('data-confirm-relic-duel')) {
      const itemId = get('data-confirm-relic-duel');
      const holderId = RELIC_CLAIMANTS[itemId];
      const holder = npcById(holderId);
      if (!holder) return;
      sfx('duel');
      launchDuel(holder, {context:{type:'relic', npcId:holderId, relic:itemId}});
      return;
    }
    if (has('data-relic-reply')) {
      const itemId = get('data-relic-reply');
      markRelicTalk(itemId, get('data-tone'));
      sfx('page');
      return;
    }
    if (has('data-relic-voice')) { sfx('open'); showRelicVoice(get('data-relic-voice')); return; }
    if (has('data-relic')) { sfx('open'); showRelics(); return; }
    if (has('data-dialogue-npc')) {
      sfx('page');
      resolveDialogueChoice(get('data-dialogue-npc'), get('data-tone'));
      return;
    }
    if (has('data-open-shop')) { sfx('open'); showShop(); return; }
    if (has('data-buy-card')) {
      sfx('buy');
      buyCard(Number(get('data-buy-card')), Number(get('data-price')));
      return;
    }
    if (has('data-buy-gift')) {
      sfx('buy');
      buyGift(get('data-buy-gift'), Number(get('data-price')));
      return;
    }
    if (has('data-buy-ring')) { sfx('buy'); buyRing(Number(get('data-price'))); return; }
    if (has('data-recover-deck')) { sfx('buy'); recoverDeck(); return; }
    if (has('data-buy-house')) { sfx('buy'); buyHouse(); return; }
    if (has('data-house-rest')) { sfx('open'); restAtHome(); return; }
    if (has('data-house-evening')) { sfx('open'); openEvening(get('data-house-evening')); return; }
    if (has('data-overlook-proposal')) { sfx('page'); openOverlookProposal(); return; }
    if (has('data-overlook-vows')) { sfx('page'); beginOverlookCutscene(get('data-overlook-vows')); return; }
    if (has('data-overlook-wedding')) { sfx('page'); completeOverlookWedding(get('data-overlook-wedding')); return; }
    if (has('data-buy-upgrade')) { sfx('buy'); buyUpgrade(get('data-buy-upgrade')); return; }

    if (has('data-relationship')) { sfx('open'); openRelationship(get('data-relationship')); return; }
    if (has('data-romance-choice')) {
      sfx('page');
      chooseRomance(get('data-romance-choice'), get('data-choice'));
      return;
    }
    if (has('data-give-gift')) {
      sfx('page');
      giveGift(get('data-give-gift'), get('data-gift'));
      return;
    }
    if (has('data-open-dates')) { sfx('open'); openDatePicker(get('data-open-dates')); return; }
    if (has('data-date-go')) { sfx('open'); goOnDate(get('data-date-go'), get('data-spot')); return; }
    if (has('data-date-from-spot')) { sfx('open'); goOnDate(get('data-date-from-spot'), get('data-spot')); return; }
    if (has('data-adult-scene')) { sfx('open'); confirmAdultScene(get('data-adult-scene')); return; }
    if (has('data-scene-consent')) { sfx('page'); showPrivateScene(get('data-scene-consent'), 0); return; }
    if (has('data-scene-choice')) {
      sfx('page');
      chooseSceneBeat(get('data-scene-choice'), Number(get('data-beat')), get('data-choice'), get('data-route') || '');
      return;
    }
    if (has('data-scene-finish')) { sfx('page'); finishPrivateScene(get('data-scene-finish')); return; }
    if (has('data-propose')) { sfx('open'); openProposal(get('data-propose')); return; }
    if (has('data-proposal-yes')) { sfx('win'); acceptProposal(get('data-proposal-yes')); return; }
    if (has('data-wedding')) { sfx('open'); openWedding(get('data-wedding')); return; }
    if (has('data-wedding-yes')) { sfx('win'); completeWedding(get('data-wedding-yes')); return; }
    if (has('data-incarnation-quest')) { sfx('open'); openIncarnationQuest(get('data-incarnation-quest')); return; }
    if (has('data-incarnation-yes')) { sfx('win'); completeIncarnation(get('data-incarnation-yes')); return; }
    if (has('data-plan-family')) { sfx('open'); openFamilyPlan(get('data-plan-family')); return; }
    if (has('data-family-choice')) {
      sfx('win');
      acceptFamily(get('data-family-choice'), get('data-family'));
      return;
    }
    if (has('data-open-house')) { sfx('open'); openHouse(); return; }
    if (has('data-close-tag-cutin')) { closeModal(); renderDuel(); return; }
    if (has('data-open-tag-ladder')) { sfx('open'); openTagLadder(); return; }
    if (has('data-tag-ladder-fight')) { sfx('duel'); openTagPartnerPicker({ladder:true}); return; }
    if (has('data-tag-practice')) { sfx('duel'); openTagPartnerPicker({title:'Casual 2v2 Tag Practice • shared 8,000 LP', opp1:'Circuit Challenger', opp2:'Harbor Rival'}); return; }
    if (has('data-tag-select')) { sfx('duel'); const opts=window.__tagContext||{};startTagDuel(get('data-tag-select'),opts);return; }
    if (has('data-tag-overdrive')) {
      if (!duel || !duel.tag || duel.tag.sync < 100 || duel.tag.overdrive) return;
      duel.tag.overdrive = true; duel.tag.sync = 0;
      duel.player.lp = Math.min(duel.player.maxLp, duel.player.lp + 800);
      duel.player.atkBonus += 1200;
      duelLog(`${duel.tag.partnerName} & Ultima unleash UNITED OVERDRIVE: +800 team LP and +1,200 ATK!`);
      window.Starfall3D?.playTagCutIn?.(duel.tag.partnerId);
      showDuelFlash?.(duel.tag.partnerId);
      renderDuel();
      return;
    }
    if (has('data-tag-shadow')) {
      if (!duel || !duel.tag || duel.tag.shadowCalled) return;
      duel.tag.shadowCalled = true;
      duel.player.atkBonus += 450; duel.player.energyBonus += 1;
      duelLog('Millennium Shadow Surge in a Tag Duel: +450 ATK and +1 energy. Your partner calls out the cost.');
      renderDuel();
      return;
    }
    if (has('data-open-world-map')) { sfx('open'); showMap(); return; }
    if (has('data-living-accept')) { sfx('page'); acceptLivingEvent(get('data-living-accept')); return; }
    if (has('data-fast-travel')) { sfx('open'); fastTravel(get('data-fast-travel')); return; }
    if (has('data-open-lounge')) { sfx('open'); openGuestLounge(); return; }
    if (has('data-pier-scene')) { const id=state.house.spouse||tournamentPartner(),name=id?(heroineById(id)?.name||partnerInfo(id)?.name||tournamentPartnerName()):'Your partner';const line=`Lanterns float out over the dark water as the last light leaves the pier. ${name} slips her hand into Ultima’s and rests her shoulder against his. “We lit these for people we lost,” she says softly, “and now we’re still here—together. I want to remember this exact tide, with you beside me.”`;openModal(`<div class="modal-head"><div><div class="modal-kicker">BOARDWALK PIER • LANTERNS FOR THE LOST • ROMANTIC SCENE</div><h2>Lanterns on the water</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml([name,'Ultima'],name,[[name,line],['Ultima','I’ll remember it too. Every light, every quiet minute.']],line)}<p class="dialogue-copy">${esc(line)}</p><div class="duel-actions"><button class="primary-button" data-open-house>BACK TO HARBOR HOUSE</button></div>`, 'wide romance-modal');return; }
    if (has('data-mai-sunset')) { const line='Mai leans on the balcony rail as the last tournament lights fade. “You didn’t treat my pass like a prize to win. You helped me take back something that was mine. That kind of respect matters to me.”';openModal(`<div class="modal-head"><div><div class="modal-kicker">HARBOR HOUSE • WINGS OF PRIDE • PRIVATE SUNSET</div><h2>Mai’s quiet thanks</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(['Mai Valentine','Ultima'],'Mai Valentine',[['Mai Valentine',line]],line)}<p class="dialogue-copy">${esc(line)}</p><div class="duel-actions"><button class="primary-button" data-open-house>BACK TO HARBOR HOUSE</button></div>`, 'small');return; }
    if (has('data-lounge-game')) { sfx('page'); openLoungeGame(get('data-lounge-game')); return; }
    if (has('data-puzzle-action')) { puzzleAction(Number(get('data-puzzle-action'))); return; }
    if (has('data-puzzle-reset')) { state.house.lounge.puzzleSelection=[];const s=$('#puzzleStatus');if(s)s.textContent='Sequence: empty';return; }
    if (has('data-puzzle-check')) { checkPuzzle(); return; }
    if (has('data-puzzle-next')) { const l=state.house.lounge;if(l.puzzleIndex>=9){openGuestLounge();return;}l.puzzleIndex++;save();openDuelPuzzle(loungeCompanions().find(x=>x.id===l.companion)||{name:'Yugi Muto',id:'yugi'});return; }
    if (has('data-rumor-board')||has('data-sidequest-open')) { sfx('open'); openRumorBoard(get('data-sidequest-open')||''); return; }
    if (has('data-sidequest-start')) { startSideQuest(get('data-sidequest-start')); return; }
    if (has('data-sidequest-step')) { advanceSideQuest(get('data-sidequest-step')); return; }
    if (has('data-sidequest-duel')) { startSideQuestDuel(get('data-sidequest-duel')); return; }
    if (has('data-sidequest-choice')) { resolveSideQuestChoice(get('data-sidequest-choice'),get('data-choice')); return; }
    if (has('data-home-activity')) { sfx('page'); openHomeActivity(get('data-home-activity')); return; }
    if (has('data-postgame-date')) { sfx('open'); openPostgameDate(get('data-postgame-date')); return; }
    if (has('data-legends-start')) { sfx('open'); openLegendsExhibition(); return; }
    if (has('data-legends-round')) { sfx('duel'); startLegendsRound(Number(get('data-legends-round')),get('data-tactic')||'clean',get('data-replay')==='1'); return; }
    if (has('data-legends-replay')) { if(!state.epilogue)state.epilogue={};state.epilogue.legendsReplayRound=0;save();openLegendsExhibition(true);return; }
    if (has('data-legends-continue-replay')) { openLegendsExhibition(true); return; }
    if (has('data-legends-advice')) { showLegendsAdvice(); return; }
    if (has('data-legends-partner')) { const id=tournamentPartner(),name=tournamentPartnerName();const line=id?(WIFE_CHEERS[id]||`${name} reminds Ultima that a single match does not define the life they chose together.`):'No partner is waiting at the rail, but Yugi is beside Ultima.';openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL LEGENDS • PRE-MATCH MOMENT</div><h2>${esc(name||'A friend')}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(name?[name,'Ultima']:['Yugi Muto','Ultima'],name||'Yugi Muto',[[name||'Yugi Muto',line]],line)}<p class="dialogue-copy">${esc(line)}</p><div class="duel-actions"><button class="primary-button" ${state.epilogue?.legendsWon?'data-legends-continue-replay':'data-legends-start'}>BACK TO THE BRACKET</button></div>`, 'small');return; }
    if (has('data-true-finale')) { sfx('page'); openTrueFinale(!!state.epilogue?.trueFinaleSeen); return; }

    if (has('data-deck')) { sfx('click'); selectDeck(get('data-deck')); return; }
    if (has('data-bracket-open')) { sfx('open'); showTournamentBracket(get('data-bracket-open')); return; }
    if (has('data-tournament-play')) { sfx('duel'); startTournamentMatch(get('data-tournament-play'),get('data-tactic')||'clean'); return; }
    if (has('data-tournament-rest')) { sfx('open'); openHouse('The round is saved. Rest before returning to the bracket.'); return; }
    if (has('data-tournament-advice')) {
      const id=get('data-tournament-advice'), def=TOURNAMENTS[id], active=state.activeTournament;
      if(def&&active){const round=def.rounds[active.round];openModal(`<div class="modal-head"><div><div class="modal-kicker">INTERMISSION • YUGI’S TACTICAL ADVICE</div><h2>Read the next opponent</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(['Yugi Muto','Ultima'],'Yugi Muto',[['Yugi Muto',`“${round?.name||'The next rival'} leans on ${round?.passive?.name||'a steady strategy'}. Watch how they spend energy, protect their field, and try to make you rush. Stay yourself—that’s what no bracket can predict.”`]],'Tactical advice between rounds.') }<div class="duel-actions"><button class="primary-button" data-bracket-open="${id}">BACK TO BRACKET</button></div>`, 'small');}
      return;
    }
    if (has('data-tournament-partner')) { const id=tournamentPartner(),name=tournamentPartnerName();const line=id?(WIFE_CHEERS[id]||`${name} squeezes Ultima’s hand and reminds him that the match is only one part of the day.`):'A trusted partner is not at the arena yet.';openModal(`<div class="modal-head"><div><div class="modal-kicker">INTERMISSION • A MOMENT BEFORE THE NEXT ROUND</div><h2>${esc(name||'Your partner')}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>${portraitHtml(name?[name,'Ultima']:['Ultima'],name||'Ultima',name?[[name,line]]:null,line)}<p class="dialogue-copy">${esc(line)}</p><p class="consent-note">Ultima’s bracket progress is saved. No relationship route or permanent choice is changed by this intermission.</p><div class="duel-actions"><button class="primary-button" data-bracket-open="${state.activeTournament?.id||''}">BACK TO BRACKET</button></div>`, 'small'); return; }
    if (has('data-tournament-enter')) { sfx('duel'); enterTournament(get('data-tournament-enter')); return; }
    if (has('data-tournament-next')) { sfx('duel'); startTournamentMatch(get('data-tournament-next')); return; }
    if (has('data-open-tournaments')) { sfx('open'); showTournamentHub(); return; }

    if (has('data-play-card')) {
      if (!duel) return;
      const idx = Number(get('data-play-card'));
      if (playCard('player', idx)) {
        sfx('page');
        afterPlayerAction();
      }
      return;
    }
    if (has('data-attack')) {
      if (!duel) return;
      const idx = Number(get('data-attack'));
      if (resolveAttack('player', idx)) {
        sfx('click');
        afterPlayerAction();
      }
      return;
    }
    if (has('data-end-turn')) {
      if (!duel || duel.turn !== 'player' || duel.over) return;
      sfx('click');
      endPlayerTurn();
      return;
    }
    if (has('data-surrender')) {
      if (!duel) return;
      sfx('lose');
      finishDuel(false);
      return;
    }
  });

  // ---------------------------------------------------------------------------
  // Main loop & boot
  // ---------------------------------------------------------------------------
  let lastFrame = 0;
  function loop(now) {
    const t = now / 1000;
    const dt = Math.min(.05, lastFrame ? (now - lastFrame) / 1000 : .016);
    lastFrame = now;

    updateNpcs(t);
    if (running) {
      movePlayer(dt);
      if (!modalOpen() && !duel) { checkChips(); checkLivingWorld(t); }
      refreshLocation();
      saveTimer += dt;
      if (saveTimer > 8) { saveTimer = 0; save(); }
    }
    camera.x += (state.x - camera.x) * Math.min(1, dt * 5.2);
    camera.y += (state.y - camera.y) * Math.min(1, dt * 5.2);

    hintTimer += dt;
    if (hintTimer > .12) { hintTimer = 0; updateHint(); }

    drawWorld(t);
    drawMini();
    requestAnimationFrame(loop);
  }

  function init() {
    resize();
    window.StarfallWorldData = { trails: TRAILS, trees: TREES, chips: CHIPS, dates: DATE_SPOTS, moving: false, zones: ZONES, activeZone: zoneIdAt(state.x, state.y), crowdMood: 'curious', weather: 'Sunny Day', tagPartner: '', tagPartners: npcs.map(n=>({id:n.id,name:n.name,color:n.color})) };
    try { window.starfall3DEnabled = window.Starfall3D?.init($('#stage')) === true; }
    catch (error) {
      window.starfall3DEnabled = false;
      $('#world').style.visibility = '';
      $('#world3d')?.remove();
      console.warn('Three.js world renderer unavailable; using the classic world renderer.', error);
    }
    setupKeyboard();
    setupJoystick();
    setupButtons();
    syncStartScreen();
    syncSoundButton();
    updateHud();
    updateNpcs(0);
    camera.x = state.x;
    camera.y = state.y;
    refreshLocation(true);
    syncZone(true);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 150));
    window.addEventListener('beforeunload', () => { if (running) save(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) save(); });
    requestAnimationFrame(loop);
  }

  init();
})();
