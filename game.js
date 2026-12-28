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
    {name:'Sealed Apocrypha', type:'spell', rarity:'Legendary', stars:0, atk:0, cost:3, icon:'⛧', theme:'generic', effect:{kind:'destroyAllEnemy'}, desc:'A forbidden card. Destroy all opponent monsters. Cannot be bought.'}
  ];

  const THEME_DECKS = {
    grave:[0,1,2,3,4,5,6,13,15,16,20,21,22],
    toon:[7,8,9,10,11,12,14,17,18,19,21,22,37,23],
    reserve:[2,13,17,9,10,23,8,18,29,34,22],
    magic:[26,27,28,34,35,36,23,24,6,22],
    dragon:[30,31,29,28,36,25,23,24,22],
    wind:[32,33,28,36,23,25,34,22],
    warrior:[29,28,30,34,36,23,25,24,22],
    rare:[30,31,26,28,36,25,24,34,23,22,38]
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
    {id:'mai', name:'Mai Valentine', title:'Harpie Duelist', x:470, y:760, color:'#d9909f', art:'♠', theme:'wind',
      passive:{name:'Harpie’s Wind', type:'atk', value:150, desc:'All monsters gain +150 ATK.'}, rewardMoney:100, rewardCard:33,
      unique:'“You’re not the same duelist who stepped off the ferry. Good. Winning should change you.”'},
    {id:'tea', name:'Tea Gardner', title:'Harbor Duelist', x:900, y:600, color:'#8bb9a1', art:'✧', theme:'magic',
      passive:{name:'Cheerful Heart', type:'lp', value:300, desc:'Starts with +300 LP.'}, rewardMoney:90, rewardCard:23,
      unique:'“I’m glad Yugi has another friend he can count on. And you duel pretty well too!”'},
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
      unique:'“The circuit remembers every champion. It also remembers every duelist who earned the crowd.”'}
  ];
  const npcById = id => npcs.find(n => n.id === id);
  const PARTNER_IDS = ['mira', 'whimsy', 'necrova'];
  const PARTNERS = [
    {id:'mira', name:'Mira', art:'✧', tone:'moonlit', ageLabel:'25', favorGift:'bloom',
      intro:'Mira leans on the harbor rail, the moon behind her. “Ultima, I’m glad you came back. We’ve still got plenty to discover.”',
      lines:{honest:'“I like how straightforward you are. It makes it easy to trust you.”', shared:'“You always find a way to make a duel feel like an adventure.”', flirt:'“Careful, Ultima. Keep looking at me like that and I might start hoping you mean it.”'},
      date:'Mira walks beside you, sharing stories between the passing waves.'},
    {id:'whimsy', name:'Whimsy', art:'☼', tone:'rose', ageLabel:'Adult spirit', favorGift:'quill',
      intro:'Whimsy flickers into view inside a swirl of bright ink. “You can see me. Good. I was starting to think I’d have to throw a card at your head.”',
      lines:{honest:'“You listen like I’m a person, not a trick. I won’t forget that.”', shared:'“Toon World is more fun when you’re the one playing.”', flirt:'“Oh, charming and sincere. Dangerous combination, Ultima.”'},
      date:'Whimsy drifts beside you, drawing little stars in the air as you walk.'},
    {id:'necrova', name:'Necrova', art:'☥', tone:'violet', ageLabel:'Adult spirit', favorGift:'lily',
      intro:'Necrova waits beneath the old stone arch, still as dusk. “Only you hear the valley breathe. I do not take that trust lightly.”',
      lines:{honest:'“There is honesty in your voice. The dead value that more than promises.”', shared:'“Necrovalley is quiet with you near. I find I do not mind sharing the silence.”', flirt:'“You are bold to look at a keeper of graves that way. I am... not offended.”'},
      date:'Necrova walks close beside you, her cloak brushing the quiet path.'}
  ];
  const partnerInfo = id => PARTNERS.find(p => p.id === id);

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
      desc:'A three-round opener for new circuit duelists. Star Chips are required to enter and the winner earns tournament chips, coins, and the Millennium Key.',
      rounds:[
        {id:'rookie1', name:'Dockhand Duelist', theme:'warrior', passive:{name:'Dockside Grit', type:'lp', value:300, desc:'+300 LP.'}, rewardMoney:45},
        {id:'rookie2', name:'Harbor Regular', theme:'wind', passive:{name:'Salt Breeze', type:'atk', value:100, desc:'+100 ATK.'}, rewardMoney:55},
        {id:'rookie3', name:'Cup Finalist Mira', theme:'toon', passive:{name:'Harbor Resolve', type:'lp', value:400, desc:'+400 LP.'}, rewardMoney:70}
      ]},
    shrine:{id:'shrine', name:'Shrine Invitational', short:'SHRINE INVITATIONAL', entryChips:3, prizeChips:4, prizeMoney:380, item:'scale', prizeCard:25,
      desc:'Three veteran rounds at the old shrine. Entry costs Star Chips; victory awards the Millennium Scale and a rare card.',
      rounds:[
        {id:'shrine1', name:'Shrine Acolyte', theme:'magic', passive:{name:'Candlelight', type:'lp', value:400, desc:'+400 LP.'}, rewardMoney:60},
        {id:'shrine2', name:'Gravekeeper Warden', theme:'grave', passive:{name:'Warden’s Oath', type:'atk', value:150, desc:'+150 ATK.'}, rewardMoney:75},
        {id:'shrine3', name:'High Priestess Solenne', theme:'wind', passive:{name:'Sky Choir', type:'draw', value:1, desc:'Draw +1 at duel start.'}, rewardMoney:95}
      ]},
    champions:{id:'champions', name:'Champions Circuit', short:'CHAMPIONS CIRCUIT', entryChips:4, prizeChips:6, prizeMoney:650, item:'tauk', prizeCard:31,
      desc:'The island’s toughest bracket. Entry costs Star Chips; the champion claims the Millennium Tauk and a Legendary card.',
      rounds:[
        {id:'champ1', name:'Circuit Contender', theme:'dragon', passive:{name:'Dragon’s Roar', type:'atk', value:150, desc:'+150 ATK.'}, rewardMoney:85},
        {id:'champ2', name:'Rare Hunter Ace', theme:'rare', passive:{name:'Hunter’s Edge', type:'energy', value:1, desc:'+1 energy each turn.'}, rewardMoney:100},
        {id:'champ3', name:'Grand Champion Orion', theme:'magic', passive:{name:'Crown Aura', type:'lp', value:600, desc:'+600 LP and +100 ATK.'}, rewardMoney:130}
      ]}
  };
  const HOUSE_DEF = {
    price:600, name:'Shared Harbor Cottage', x:1180, y:1020,
    upgrades:[
      {id:'library', name:'Harbor Library', price:260, glyph:'▤', desc:'A quiet room of books. Adds +10% coins to every duel victory.'},
      {id:'duelWing', name:'Duel Wing', price:320, glyph:'⚔', desc:'A private practice table. Ultima begins every duel turn with +1 energy.'},
      {id:'garden', name:'Lantern Garden', price:240, glyph:'✿', desc:'A lantern-lit garden. Shop gifts cost 15% less.'},
      {id:'familyRoom', name:'Family Room', price:300, glyph:'⌂', desc:'A warm room prepared in advance. Required before planning a family.'}
    ]
  };
  const CHIPS = [
    {x:520,y:300}, {x:820,y:260}, {x:1250,y:300}, {x:1750,y:560},
    {x:1880,y:820}, {x:1650,y:1130}, {x:1180,y:1260}, {x:720,y:600}
  ];
  const ZONES = [
    {id:'harbor', name:'CRESCENT HARBOR', x:900, y:1060, r:330},
    {id:'docks', name:'SHADOW DOCKS', x:360, y:470, r:260},
    {id:'shrine', name:'SHRINE HEIGHTS', x:1560, y:430, r:310},
    {id:'circuit', name:'TOURNAMENT GROUNDS', x:1360, y:1220, r:250},
    {id:'ruins', name:'DARK RUINS', x:1820, y:1000, r:250}
  ];
  const DIFFICULTIES = {
    story:{name:'Story', desc:'Forgiving opponents, +25% duel rewards, and half coin penalties.', oppLp:-500, oppAtk:-100, reward:1.25, penalty:.5},
    standard:{name:'Standard', desc:'Balanced duels, rewards, and Shadow Game stakes.', oppLp:0, oppAtk:0, reward:1, penalty:1},
    veteran:{name:'Veteran', desc:'Stronger decks, +15% opponent ATK, and harsher stakes.', oppLp:500, oppAtk:150, reward:.9, penalty:1.25},
    shadow:{name:'Shadow', desc:'Optimized opponents, high-risk penalties, and lower duel income.', oppLp:1000, oppAtk:300, reward:.75, penalty:1.5}
  };

  // ---------------------------------------------------------------------------
  // State, save/load
  // ---------------------------------------------------------------------------
  const relation = () => ({affection:0, choices:{}, dated:false, datedSpots:[], sceneSeen:false, engaged:false, married:false, incarnationQuest:false, incarnated:false, children:[], familyPlan:null});
  const freshState = () => ({
    version:4, started:false, x:900, y:1080, dir:'down', muted:false, difficulty:'standard',
    money:120, chips:2, cards:[...STARTING_CARDS], ownedShop:{}, won:{}, talked:{}, dialogueChoices:{},
    duelCount:0, rematchWins:0, shopBuys:0, deck:'grave', deckSealed:false, chipsFound:[],
    shadowWins:{hunter:0,special:0}, story:{yugi:false, grandfatherRescued:false, ceremonialDone:false},
    majorChoices:{}, morality:0, reputation:0,
    items:{puzzle:false,eye:false,rod:false,ring:false,scale:false,key:false,tauk:false},
    itemsEarned:{puzzle:false,eye:false,rod:false,ring:false,scale:false,key:false,tauk:false},
    pendingRecovery:null, recoveries:[], relicTalks:{},
    relationships:{mira:relation(), whimsy:relation(), necrova:relation()},
    inventory:{gifts:{}, ring:0}, house:{owned:false, upgrades:[]},
    tournaments:{rookie:{wins:0,champion:false}, shrine:{wins:0,champion:false}, champions:{wins:0,champion:false}},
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
  const ownedRelicCount = () => relicCount();
  // ---------------------------------------------------------------------------
  // Campaign, side activities, HUD, and modal helpers
  // ---------------------------------------------------------------------------
  const campaign = [
    {chapter:'I', kind:'STORY', icon:'✧', title:'A Friend in Need', desc:'Find Yugi at the harbor square. He has news about his grandfather and needs Ultima’s help.', reward:'Millennium Puzzle', done:()=>state.story.yugi},
    {chapter:'II', kind:'TRIALS', icon:'⚔', title:'The Duelist Kingdom Gate', desc:'Prove both halves of your deck: defeat Jax in the Toon-only showcase and Rowan in the Gravekeeper-only trial.', reward:'Kingdom invitation', done:()=>!!state.won.jax && !!state.won.rowan},
    {chapter:'III', kind:'SIDE', icon:'▤', title:'Ivy’s Cabinet', desc:'Spend duel coins at Ivy’s card shop to add a card, gift, or wedding ring to your inventory.', reward:'Shop unlocked', done:()=>state.shopBuys > 0},
    {chapter:'IV', kind:'TOURNAMENT', icon:'♛', title:'Harbor Rookie Cup', desc:'Enter the Rookie Cup with Star Chips and win all three rounds to claim the Millennium Key.', reward:'Millennium Key', done:()=>state.tournaments.rookie.champion},
    {chapter:'V', kind:'SHADOW', icon:'☠', title:'Shadow at the Docks', desc:'Accept the Hooded Rare Hunter’s Shadow Game. Win to claim the Millennium Rod and protect your deck.', reward:'Millennium Rod', done:()=>(state.shadowWins.hunter || 0) > 0},
    {chapter:'VI', kind:'TOURNAMENT', icon:'♛', title:'Shrine Invitational', desc:'Win the Shrine Invitational to earn the Millennium Scale.', reward:'Millennium Scale', done:()=>state.tournaments.shrine.champion},
    {chapter:'VII', kind:'SHADOW', icon:'☠', title:'The Special Rare Hunter', desc:'Face Arcana in a high-stakes Shadow Game to win the Millennium Ring.', reward:'Millennium Ring', done:()=>(state.shadowWins.special || 0) > 0},
    {chapter:'VIII', kind:'STORY', icon:'◉', title:'Pegasus’s Game', desc:'With three Millennium Items, face Pegasus at the old estate and rescue Yugi’s grandfather.', reward:'Millennium Eye', done:()=>!!state.story.grandfatherRescued},
    {chapter:'IX', kind:'TOURNAMENT', icon:'♛', title:'Champions Circuit', desc:'Win the Champions Circuit to earn the Millennium Tauk.', reward:'Millennium Tauk', done:()=>state.tournaments.champions.champion},
    {chapter:'X', kind:'FINALE', icon:'✦', title:'The Ceremonial Duel', desc:'With all seven Millennium Items, duel Yugi and honor the friendship that began this journey.', reward:'Ultima’s next chapter', done:()=>state.story.ceremonialDone},
    {chapter:'XI', kind:'PARTNER', icon:'♥', title:'A Home Beside the Harbor', desc:'Marry someone you love and buy the shared harbor cottage.', reward:'Shared home', done:()=>PARTNER_IDS.some(id=>state.relationships[id].married) && state.house.owned},
    {chapter:'XII', kind:'FAMILY', icon:'⌂', title:'A Future of Their Choosing', desc:'Prepare the Family Room and choose an age-appropriate adoption or mentorship family plan with your spouse.', reward:'Family chapter', done:()=>PARTNER_IDS.some(id=>state.relationships[id].children.length > 0)}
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
    if (next) return {kind:`CHAPTER ${next.chapter} • ${next.kind}`, title:next.title, text:next.desc, reward:next.reward};
    return {kind:'POST-GAME', title:'The Isles Remember', text:'Every chapter is complete. Revisit rivals, defend your relics, upgrade the cottage, and keep dueling for rare cards and coins.', reward:'Endless circuit'};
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
  }
  function closeModal() { backdrop.hidden = true; if (state.started) save(); }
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
    return `${npc.unique || ''} ${known.join(' ')}`.trim();
  }

  function showJournal() {
    const items = campaign.map(q => `<div class="journal-item"><div class="journal-icon">${q.icon}</div><div><span class="journal-chapter">CHAPTER ${q.chapter} • ${q.kind}</span><b>${esc(q.title)}</b><p>${esc(q.desc)}</p></div><span class="journal-state ${q.done()?'done':''}">${q.done()?'COMPLETE':'IN PROGRESS'}</span></div>`).join('');
    const sides = SIDE_QUESTS.map(s => `<div class="side-item ${s.done()?'done':''}"><span>${s.done()?'✓':'○'}</span><div><b>${esc(s.title)}</b>${esc(s.desc)}</div></div>`).join('');
    const rels = PARTNER_IDS.map(id => {
      const p = partnerInfo(id), r = state.relationships[id];
      return `<div class="relationship-row"><b>${p.name}</b><span>${'♥'.repeat(r.affection)}${'♡'.repeat(5-r.affection)}</span><small>${esc(partnerStatus(id))}</small><button class="secondary-button" data-relationship="${id}">OPEN HEART</button></div>`;
    }).join('');
    const permanent = Object.keys(state.majorChoices).length ?
      `<h3 class="journal-section-title">PERMANENT CHOICES</h3><div class="choice-summary">${Object.entries(state.majorChoices).map(([k,v])=>`<span class="tag ${v==='good'?'teal':v==='bad'?'danger':'gold'}">${esc(k)} • ${esc(v)}</span>`).join('')}</div>` : '';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">FIELD NOTES • ${campaignProgress()} / ${campaign.length} CHAPTERS • ${championNames().length} TITLES</div><h2>Adventurer's journal</h2><p class="modal-sub">Ultima’s progress across Starfall Isles. Every chapter and side activity is available whenever you choose.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <h3 class="journal-section-title">MAIN STORY</h3><div class="journal-list">${items}</div>
      <h3 class="journal-section-title">SIDE ACTIVITIES</h3><div class="side-grid">${sides}</div>
      <h3 class="journal-section-title">RELATIONSHIPS • ADULT CHARACTERS • NON-GRAPHIC</h3><p class="modal-sub">Mira, Whimsy, and Necrova each have independent romance arcs. Affection, dates, consent, rings, marriages, incarnations, homes, and family plans are chosen openly and can wait as long as you like.</p><div class="relationship-list" style="margin-top:10px">${rels}</div>${permanent}
      <div class="modal-footer"><span class="footer-note">DUEL COINS ${state.money} • STAR CHIPS ${state.chips} • RELICS ${relicCount()}/7 • REPUTATION ${state.reputation}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }

  function showCollection() {
    const theme = activeTheme();
    const deckButtons = ['grave','toon'].map(id => {
      const count = ownedDeckIds(id).length;
      return `<button class="deck-button ${theme===id?'active':''}" data-deck="${id}" ${state.deckSealed?'disabled':''}><b>${DECKS[id].name}</b><small>${count} owned • ${deckSize(id)}-card battle deck</small></button>`;
    }).join('');
    const reserveNote = state.deckSealed ? `<button class="deck-button ${theme==='reserve'?'active':''}" disabled><b>Reserve Deck</b><small>Advanced decks sealed • recover at Ivy’s for 200 coins or defeat the Hunter</small></button>` : '';
    const cards = [...state.cards].sort((a,b) => (cardPool[a].theme.localeCompare(cardPool[b].theme)) || cardPool[b].stars - cardPool[a].stars).map(id => {
      const c = cardPool[id], inDeck = theme !== 'reserve' && (c.theme === theme || c.theme === 'generic');
      return `<article class="collect-card ${inDeck?'in-deck':''}"><span class="card-rarity">${c.rarity}</span><div class="art ${c.theme}">${c.icon}</div><div class="stars">${'✦'.repeat(c.stars) || '✧'}</div><b>${esc(c.name)}</b><small>${c.type.toUpperCase()}${c.atk ? ` • ${c.atk} ATK` : ''} • ${c.cost} ENERGY</small>${inDeck?'<span class="in-deck-mark">IN ACTIVE DECK</span>':''}<p class="card-desc">${esc(c.desc)}</p></article>`;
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
  function showRelicVoice(id) {
    const r = relicById(id);
    if (!r || !state.items[id]) return;
    const chosen = state.relicTalks[id];
    const reply = chosen ? `<p class="dialogue-copy">${esc(r.replies[chosen])}</p>` : `<p class="dialogue-copy">“${esc(r.talking.replace(/^“|”$/g,''))}”</p><p class="consent-note">Ultima chooses how to answer. The alter ego can speak, but it cannot act through him.</p><div class="choice-grid">${[['stand','Stand your ground','“I decide my own path.”'],['counsel','Ask for counsel','“What would you have me consider?”'],['doubt','Admit a doubt','“I am not certain.”']].map(([tone,title,quote])=>`<button class="choice-button" data-relic-reply="${id}" data-tone="${tone}"><b>${title.toUpperCase()}</b>${quote}</button>`).join('')}</div>`;
    openModal(`<div class="modal-head"><div><div class="modal-kicker">${r.name.toUpperCase()} • ALTER EGO: ${r.alter.toUpperCase()}</div><h2>A voice only Ultima hears</h2><p class="modal-sub">${esc(r.itemEcho)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="relic-card owned" style="margin-bottom:12px"><div class="relic-glyph">${r.glyph}</div><div><b>${r.alter}</b><small>${esc(r.desc)}</small></div></div>${reply}<div class="duel-actions"><button class="secondary-button" data-relic="${id}">RETURN TO RELICS</button><button class="secondary-button" data-close>CLOSE</button></div>`, 'small');
  }

  function showMap() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL ISLES • EXPLORATION MAP</div><h2>Crescent Harbor & Beyond</h2><p class="modal-sub">Every chapter, duel, date spot, and side activity is available at any time. Talk to Yugi near the harbor square to begin the story.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="map-wrap"><canvas id="bigmap" width="760" height="420"></canvas></div><div class="legend"><span><i style="background:#fff1b8"></i>Ultima</span><span><i style="background:#f0a68b"></i>Duelists</span><span><i style="background:#eac779"></i>Star Chips</span><span><i style="background:#e6a0ad"></i>Date spots</span><span><i style="background:#7dcbb0"></i>Shared house</span><span><i style="background:#b5a2e8"></i>Spirits</span></div><div class="modal-footer"><span class="footer-note">STAR CHIPS ${state.chips} • DUEL COINS ${state.money} • ${npcs.filter(n=>!state.won[n.id] && !n.shadowTier).length} WORLD DUELISTS UNBEATEN</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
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
    x.fillStyle='rgba(10,20,22,.72)'; x.font='700 10px Barlow Condensed, sans-serif'; x.fillText('STARFALL ISLES', 16, 24);
  }
  function drawBigBuilding(x, px, py, label, color) {
    x.fillStyle = 'rgba(7,16,18,.42)'; x.beginPath(); x.ellipse(px,py+8,37,13,0,0,TAU); x.fill();
    x.fillStyle = color; x.beginPath(); x.roundRect(px-22, py-20, 44, 34, 6); x.fill();
    x.fillStyle = 'rgba(14,25,27,.72)'; x.beginPath(); x.moveTo(px-27,py-19); x.lineTo(px,py-39); x.lineTo(px+27,py-19); x.closePath(); x.fill();
    x.fillStyle = '#ecdfc2'; x.font = '700 9px Barlow Condensed, sans-serif'; x.textAlign='center'; x.fillText(label, px, py+27); x.textAlign='start';
  }

  function showSettings() {
    const options = Object.entries(DIFFICULTIES).map(([id,d]) => `<button class="choice-button ${state.difficulty===id?'good':''}" data-difficulty-set="${id}"><b>${d.name.toUpperCase()} DIFFICULTY${state.difficulty===id?' • ACTIVE':''}</b>${esc(d.desc)}</button>`).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SYSTEM • SAVE & DIFFICULTY</div><h2>Settings</h2><p class="modal-sub">Difficulty can be changed outside of duels. The save lives in this browser and records all permanent choices.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div><div class="choice-grid">${options}</div><p class="consent-note">Major story choices and permanent dialogue choices cannot be undone once confirmed. Your save stores the world state, relationships, home, relics, and tournament record.</p><div class="duel-actions"><button class="secondary-button" data-close>CLOSE</button><button class="danger-button" data-reset-save>ERASE SAVE & RESTART</button></div>`, 'small');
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
      <div class="npc-layout"><div class="portrait"><span>${npc.art}</span><small>${esc(npc.name.toUpperCase())}</small></div><div>
        ${note?`<p class="consent-note">${esc(note)}</p>`:''}
        <div class="awareness">${esc(npcAwareness(npc))}</div>
        <div class="passive-line"><b>PASSIVE</b><span><strong style="color:#e8dfc9">${esc(npc.passive.name)}</strong> — ${esc(npc.passive.desc)}</span></div>
        ${npc.lock?`<p class="modal-sub"><span class="tag gold">DECK TRIAL</span> This duel requires Ultima’s ${DECKS[npc.lock].name}.</p>`:''}
      </div></div>
      ${shopButton}
      ${relicActions}
      <div class="duel-actions"><button class="secondary-button" data-duel="${npc.id}">${state.won[npc.id]?'REMATCH ':'CHALLENGE '}${esc(npc.name.toUpperCase())} • ◈ ${npc.rewardMoney}</button></div>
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
      outcome = 'Ultima chooses generosity. The harbor notices the kindness, and ${npc.name} presses a Starlight Charm into his hand.';
    } else if (tone === 'neutral') {
      state.money += 65;
      outcome = 'Ultima keeps the arrangement clear and fair. ${npc.name} pays 65 duel coins, and the exchange ends without resentment.';
    } else {
      state.reputation -= 3; state.morality -= 1; state.money += 110;
      if (!state.cards.includes(38)) state.cards.push(38);
      outcome = 'Ultima takes advantage of the moment: 110 duel coins and a forbidden copy of Sealed Apocrypha. ${npc.name} will not forget the sharp edge in his voice.';
    }
    save(); updateHud();
    openGenericNpc(npc, outcome.replace(/\$\{npc\.name\}/g, npc.name));
  }

  function openYugi(note='') {
    if (!state.story.yugi) {
      openModal(`<div class="modal-head"><div><div class="modal-kicker">CRESCENT HARBOR • YUGI’S REQUEST • ORIGINAL-STORY ARC</div><h2>A Friend in Need</h2><p class="modal-sub">Yugi Muto is waiting by the harbor square. Overhead, gulls circle a dark tower on the far shore.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
        <div class="npc-layout"><div class="portrait"><span>♟</span><small>YUGI MUTO</small></div><div><p>Yugi turns the Millennium Puzzle over in his hands. “Ultima... my grandfather is gone. Pegasus took him from the game shop.” His voice is steady, but his fingers tighten around the chain. “I can’t do this alone. I know what you carry in your deck. Will you help me bring him home?”</p><div class="awareness">This is the beginning of the original-arc story, told with Ultima at Yugi’s side as a friend and independent duelist. Your reply here is a <b>permanent major choice</b>.</div></div></div>
        <h3>Ultima’s answer <span class="permanent-badge">MAJOR • PERMANENT</span></h3><div class="choice-grid">
          <button class="choice-button good" data-yugi-choice="good"><b>GOOD • “I’M WITH YOU. NO PRICE.”</b>Stand beside Yugi without asking for anything. Reward: +2 Reputation, Starlight Charm, the Millennium Puzzle, and Yugi’s trust.<small>The story remembers that Ultima chose friendship first.</small></button>
          <button class="choice-button neutral" data-yugi-choice="neutral"><b>PRAGMATIC • “I’LL HELP — SHARE THE COSTS.”</b>Agree, with expenses covered. Reward: +50 duel coins and the Millennium Puzzle.<small>The mission moves forward, though the bond starts on practical ground.</small></button>
          <button class="choice-button bad" data-yugi-choice="bad"><b>BAD • “WHAT’S IN IT FOR ME?”</b>Make Yugi pay before helping. Reward: +80 duel coins, Sealed Apocrypha, −3 Reputation, and the Millennium Puzzle.<small>Yugi still gets help, but the harbor hears how Ultima drove the bargain.</small></button>
        </div>`, 'wide');
      return;
    }
    const ceremonialReady = relicCount() === 7 && !state.story.ceremonialDone;
    const relicActions = relicActionsHtml(npcById('yugi'));
    openModal(`<div class="modal-head"><div><div class="modal-kicker">YUGI MUTO • FRIEND • ORIGINAL-STORY ARC</div><h2>${state.story.ceremonialDone?'The bond endures':'Stand with Yugi'}</h2><p class="modal-sub">${state.story.ceremonialDone?'The Ceremonial Duel is complete. Yugi still leaves the challenge open whenever Ultima wants a rematch.':'Yugi smiles. “You stayed. Whatever happens next, we face it together.”'}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="npc-layout"><div class="portrait"><span>♟</span><small>YUGI MUTO</small></div><div>${note?`<p class="consent-note">${esc(note)}</p>`:''}<div class="awareness">${esc(npcAwareness(npcById('yugi')))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>Heart of the Cards</strong> — draws 1 extra card at duel start.</span></div><p class="modal-sub">${state.won.pegasus?'Grandpa is home safe. “He asks about you, you know. He says any friend of mine is welcome at the game shop.”':'Pegasus’s estate remains closed until the Millennium Items answer you. The current puzzle may require tournaments, Shadow Games, and friends across the island.'}</p></div></div>
      ${relicActions}
      <div class="duel-actions"><button class="secondary-button" data-duel="yugi">${state.won.yugi?'REMATCH YUGI':'FRIENDLY DUEL WITH YUGI'} • ◈ ${npcById('yugi').rewardMoney}</button>${ceremonialReady?`<button class="primary-button" data-ceremonial-duel>THE CEREMONIAL DUEL • ALL 7 RELICS</button>`:''}${state.story.ceremonialDone?`<span class="tag teal">CEREMONIAL DUEL COMPLETE</span>`:`<span class="tag gold">RELICS ${relicCount()}/7 FOR FINALE</span>`}</div>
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
      note = 'Ultima clasps Yugi’s shoulder. “I’m with you. No price.” Yugi exhales and gives him the Millennium Puzzle to carry while they search for Grandpa. Yugi’s trust is the first reward of this path.';
    } else if (tone === 'neutral') {
      state.money += 50;
      note = 'Ultima agrees to help and asks that shared costs be covered. Yugi nods and hands over 50 duel coins along with the Millennium Puzzle. The mission is clear; trust will have to be built.';
    } else {
      state.money += 80; state.reputation -= 3; state.morality -= 1;
      if (!state.cards.includes(38)) state.cards.push(38);
      note = 'Ultima names his price. Yugi pays 80 duel coins and gives him the Millennium Puzzle, hurt but determined. The harbor hears about the bargain, and a forbidden copy of Sealed Apocrypha appears in Ultima’s collection.';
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
      <div class="npc-layout"><div class="portrait"><span>◉</span><small>PEGASUS</small></div><div>${note?`<p class="consent-note">${esc(note)}</p>`:''}<div class="awareness">${esc(npcAwareness(npcById('pegasus')))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>Toon Eye</strong> — draws 1 extra card at duel start.</span></div><p class="modal-sub">${defeated ? 'Grandpa is safe. Returning here after the rescue is a rematch and a chance to defend the Millennium Eye if Pegasus challenges for it.' : 'Defeat Pegasus with three Millennium Items to rescue Yugi’s grandfather and claim the Millennium Eye. Win or lose, every dialogue option with Pegasus is available below.'}</p></div></div>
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
      <div class="npc-layout"><div class="portrait"><span>${npc.art}</span><small>${esc(npc.name.toUpperCase())}</small></div><div><div class="awareness">${esc(npcAwareness(npc))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>${esc(npc.passive.name)}</strong> — ${esc(npc.passive.desc)}</span></div><p class="modal-sub">${special?'Arcana smiles without warmth. “The best prizes carry the sharpest edge. Will you risk what you have built?”':'The Hunter taps a sealed deck case. “One match. Your deck against mine. The shadow keeps what it wins.”'}</p></div></div>
      <div class="duel-stakes"><b>Stakes disclosed:</b> ${esc(stakes)}</div>
      ${special && relicActionFor(npc) ? `<div class="consent-note">The Millennium Ring is separate from this Shadow Game. After you hold it, Arcana may also challenge for it in a relic duel. Any item Arcana steals in a Shadow Game can be recovered by beating Arcana.</div>` : ''}
      ${npc.id==='hunter' && relicActionFor(npc) ? `<div class="consent-note">The Millennium Rod is separate from this Shadow Game. The Hooded Hunter can later challenge for it in a relic duel, and Ultima can challenge back if he loses it.</div>` : ''}
      ${relicActionFor(npc) ? `<div class="duel-actions"><button class="secondary-button" data-relic-duel="${relicActionFor(npc).id}">${relicActionFor(npc).owned?'DEFEND':'RECLAIM'} ${relicById(relicActionFor(npc).id).name.toUpperCase()} • RELIC DUEL</button></div>` : ''}
      <div class="duel-actions"><button class="secondary-button" data-close>DECLINE • NOT READY</button><button class="primary-button" data-shadow-accept="${npc.id}">I ACCEPT THE SHADOW GAME</button></div>`, 'wide');
  }

  function openRelicDuelConsent(itemId) {
    const item = relicById(itemId), holderId = RELIC_CLAIMANTS[itemId], holder = npcById(holderId);
    if (!item || !holder || !state.itemsEarned[itemId]) return;
    const owned = !!state.items[itemId];
    openModal(`<div class="modal-head"><div><div class="modal-kicker">RELIC DUEL • ${item.name.toUpperCase()} • ${owned?'DEFEND':'RECLAIM'}</div><h2>${holder.name} wants the ${item.name} back</h2><p class="modal-sub">${owned ? `${holder.name} has not given up on the ${item.name}. This duel is consent-based: Ultima may defend it or walk away. Losing returns the relic to ${holder.name}, but it can be reclaimed later.` : `${holder.name} is holding the ${item.name}. Win this duel to reclaim it; losing costs nothing beyond pride and duel time.`}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="npc-layout"><div class="portrait"><span>${holder.art}</span><small>${esc(holder.name.toUpperCase())}</small></div><div><div class="awareness">${esc(npcAwareness(holder))}</div><div class="passive-line"><b>PASSIVE</b><span><strong>${esc(holder.passive.name)}</strong> — ${esc(holder.passive.desc)}</span></div></div></div>
      <div class="duel-stakes"><b>Relic stakes:</b> ${owned?`If Ultima loses, ${item.name} returns to ${holder.name} and becomes the active recovery objective. Win to keep it.`:`If Ultima wins, ${item.name} returns to Ultima’s bond and the recovery objective clears. If he loses, the item stays with ${holder.name} and can be challenged for again.`}</div>
      <div class="duel-actions"><button class="secondary-button" data-close>WALK AWAY</button><button class="primary-button" data-confirm-relic-duel="${itemId}">${owned?'DEFEND THE RELIC':'CHALLENGE FOR THE RELIC'}</button></div>`, 'wide');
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
  function openHouse() {
    const h = state.house;
    if (!h.owned) {
      openModal(`<div class="modal-head"><div><div class="modal-kicker">SHARED HARBOR COTTAGE • HOME OWNERSHIP</div><h2>A place beside the harbor</h2><p class="modal-sub">A sunlit cottage with room for a duel table, a library, a garden, and whichever future Ultima and his partner choose. Ownership is optional until you want a shared home.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
        <p class="consent-note">Duel winnings pay for the home. Star Chips are tournament-only and cannot be spent here. Any partner can share the cottage after marriage; upgrades belong to the shared life you build.</p>
        <div class="modal-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-buy-house ${state.money<HOUSE_DEF.price?'disabled':''}>BUY ${HOUSE_DEF.name.toUpperCase()} • ◈ ${HOUSE_DEF.price}</button></div>
        <div class="modal-footer"><span class="footer-note">DUEL COINS ${state.money} • NEED ◈ ${HOUSE_DEF.price}</span><span class="tag gold">LIFETIME SHARED HOME</span></div>`, 'small');
      return;
    }
    const upgrades = HOUSE_DEF.upgrades.map(u => {
      const built = h.upgrades.includes(u.id);
      return `<article class="house-card ${built?'owned':''}"><b>${u.glyph} ${esc(u.name)}${built?' • BUILT':''}</b><small>${esc(u.desc)}</small><button class="buy-button" data-buy-upgrade="${u.id}" ${built || state.money<u.price ? 'disabled' : ''}>${built?'BUILT':`BUILD • ◈ ${u.price}`}</button></article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">SHARED HARBOR COTTAGE • ${h.upgrades.length}/4 ROOMS BUILT • DUEL COINS ${state.money}</div><h2>Ultima’s home</h2><p class="modal-sub">Marry a partner to share the cottage with them. The Family Room is required before you can plan an adoption or mentorship family.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="house-grid">${upgrades}</div>
      <div class="modal-footer"><span class="footer-note">HOME OWNED • ${partnerDisplay().length?`SHARED WITH ${partnerDisplay().join(' & ').toUpperCase()}`:'NO PARTNER MARRIED YET'}</span><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function buyHouse() {
    if (state.house.owned) return;
    if (state.money < HOUSE_DEF.price) { toast('Not enough duel coins for the cottage'); return; }
    state.money -= HOUSE_DEF.price;
    state.house.owned = true;
    state.majorChoices['Harbor Cottage'] = 'good';
    save(); updateHud(); toast('Shared harbor cottage purchased'); openHouse();
  }
  function buyUpgrade(id) {
    const u = HOUSE_DEF.upgrades.find(x => x.id === id);
    if (!u || !state.house.owned || state.house.upgrades.includes(id)) return;
    if (state.money < u.price) { toast('Not enough duel coins for that room'); return; }
    state.money -= u.price; state.house.upgrades.push(id);
    save(); updateHud(); toast(`${u.name} built`); openHouse();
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
      <div class="romance-layout"><div class="romance-art ${p.tone}"><span>${p.art}</span><small>${p.name} & ULTIMA</small></div><div>${note?`<p class="consent-note">${esc(note)}</p>`:`<p class="dialogue-copy">${esc(p.intro)}</p>`}<div class="romance-status">${statusTags}</div><div class="hearts">${'♥'.repeat(r.affection)}${'♡'.repeat(5-r.affection)}</div><p class="modal-sub">${esc(npcAwareness(npc))}</p></div></div>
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
    openRelationship(id, `${p.name} spends ${spot.name.toLowerCase().replace('moonlit pier','the moonlit pier').replace('lantern garden','the lantern garden').replace('ember café','the ember café').replace('tidepool terrace','the tidepool terrace')} with Ultima. ${spot.desc} ${first?`Affection ${before} → ${r.affection}/5.`:'The place feels familiar now, and neither of you hurries away.'}`);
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
    openModal(`<div class="modal-head"><div><div class="modal-kicker">CONSENSUAL ROMANCE • ${p.name.toUpperCase()} • ${beat+1}/4 • NON-GRAPHIC</div><h2>${esc(scene.title)}</h2></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="romance-art large ${p.tone}"><span>${p.art}</span><small>${p.name.toUpperCase()} & ULTIMA • ADULTS</small></div>
      <div class="scene-copy"><p>${esc(scene.copy)}</p>${beat<3?'<p class="consent-note">Choose Ultima’s reply. Either person can pause or stop at any time.</p>':'<p class="consent-note">The moment stays with them as a shared choice, with no pressure or expectation beyond it.</p>'}</div>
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
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || r.engaged || r.married) return;
    if (r.affection < 5 || !r.sceneSeen) { openRelationship(id, 'A proposal needs 5 affection hearts and a completed private moment first.'); return; }
    if (state.inventory.ring < 1) { openRelationship(id, 'A wedding ring is required. Ivy sells one for 260 duel coins.'); return; }
    openModal(`<div class="modal-head"><div><div class="modal-kicker">PROPOSAL • ${p.name.toUpperCase()} • MAJOR • PERMANENT</div><h2>Ask ${p.name} to marry you?</h2><p class="modal-sub">${p.name} is ${p.ageLabel === '25' ? '25 and Ultima is 25' : 'an adult spirit and Ultima is 25'}. The proposal uses your wedding ring. ${p.name} can freely accept or decline, and the answer becomes a permanent part of this story.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <p class="consent-note">Ultima takes out the ring. “${p.name}, I want a future where we choose each other openly—not because a card or relic says so, but because we both mean it. Will you marry me?” ${p.name} answers, “I want that too, if we keep choosing it every day.”</p>
      <div class="duel-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-proposal-yes="${id}">ACCEPT THE PROPOSAL • PERMANENT</button></div>`, 'romance-modal');
  }
  function acceptProposal(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || r.engaged || r.married || state.inventory.ring < 1) return;
    state.inventory.ring--; r.engaged = true;
    state.majorChoices[`Proposal: ${p.name}`] = 'committed';
    save(); updateHud();
    openRelationship(id, `Ultima and ${p.name} are engaged. The ring settles on her hand, and the promise belongs to both of them. The wedding can be planned whenever they are ready${p.id!=='mira'?', and her separate Incarnation Quest opens after the marriage':''}.`);
  }
  function openWedding(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.engaged || r.married) return;
    const spirit = p.id !== 'mira';
    const story = spirit
      ? `${p.name} is an adult spirit bound to Ultima’s deck. This wedding unites them in a ceremony both choose freely, with Yugi and found family beside the harbor. After the marriage, if ${p.name} chooses, the two can undertake her Incarnation Quest with a Millennium Item and Yugi’s support to give her a corporeal form. She remains entirely herself, cannot be controlled by any relic, and her personhood is hers—never a prize.`
      : 'A small harbor wedding beside the water, with Yugi, the island friends, and anyone else who has become family. Ultima and Mira exchange vows they wrote themselves. No one is required to attend, and the day belongs to the two of them.';
    openModal(`<div class="modal-head"><div><div class="modal-kicker">WEDDING • ${p.name.toUpperCase()} • MAJOR • PERMANENT</div><h2>Plan the wedding</h2><p class="modal-sub">${esc(story)}</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <p class="consent-note">Both parties are adults and both choose this freely. Completing the ceremony marks the marriage permanently in this save.${spirit ? ` ${p.name} marries in her spirit form; a separate Incarnation Quest becomes available afterward if she chooses to take a corporeal form.` : ''}</p>
      <div class="duel-actions"><button class="secondary-button" data-close>NOT YET</button><button class="primary-button" data-wedding-yes="${id}">EXCHANGE VOWS & MARRY</button></div>`, 'romance-modal');
  }
  function completeWedding(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.engaged || r.married) return;
    r.married = true;
    state.majorChoices[`Wedding: ${p.name}`] = 'committed';
    save(); updateHud();
    const note = p.id === 'mira'
      ? 'Ultima and Mira exchange vows beside the harbor as the evening lights come on. Friends cheer softly, and the two of them step into married life as equals.'
      : (p.id === 'whimsy'
        ? 'Ultima and Whimsy exchange vows beneath a swirl of warm ink-light. She laughs through her tears and remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.'
        : 'Ultima and Necrova speak their vows beneath the old stone arch, her voice steady and her choice her own. She remains wholly herself as a spirit for now. The Incarnation Quest is open to them whenever she freely chooses it.');
    openRelationship(id, note);
  }
  function openIncarnationQuest(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.married || r.incarnated || p.id === 'mira') return;
    if (r.affection < 5 || !r.sceneSeen || !state.story.yugi || relicCount() < 1) {
      openRelationship(id, 'The Incarnation Quest requires 5♥, a completed private moment, Yugi’s support, and at least one Millennium Item.');
      return;
    }
    const carried = RELICS.filter(x => state.items[x.id]);
    openModal(`<div class="modal-head"><div><div class="modal-kicker">INCARNATION QUEST • ${p.name.toUpperCase()} • ADULT • CONSENSUAL • PERMANENT</div><h2>${p.name}’s corporeal incarnation</h2><p class="modal-sub">Trust and story support are in place. Ultima carries ${carried.length} Millennium Item${carried.length>1?'s':''} (${carried.map(x=>x.name).join(', ')}) and Yugi stands as witness. The relic’s power is offered, never imposed: it weaves a living, corporeal form for ${p.name} from her own will and the shape of her deck. She stays entirely herself, cannot be controlled by the Item, and chooses this freely as an adult.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <p class="consent-note">This is a non-graphic, consensual rite. ${p.name} may refuse or wait. Completing it marks her corporeal incarnation permanently in this save.</p>
      <div class="duel-actions"><button class="secondary-button" data-relationship="${id}">NOT YET • RETURN TO ${p.name.toUpperCase()}</button><button class="primary-button" data-incarnation-yes="${id}">COMPLETE THE RITE • PERMANENT</button></div>`, 'romance-modal');
  }
  function completeIncarnation(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.married || r.incarnated || p.id === 'mira') return;
    if (r.affection < 5 || !r.sceneSeen || !state.story.yugi || relicCount() < 1) return;
    r.incarnationQuest = true; r.incarnated = true;
    state.majorChoices[`Incarnation: ${p.name}`] = 'completed';
    save(); updateHud();
    const note = p.id === 'whimsy'
      ? 'The Bonded Incarnation Rite answers Whimsy’s choice. Light and ink gather into a warm, living form; she takes Ultima’s hands with a laugh of wonder, entirely herself. The Millennium Item witnesses her freedom rather than owning it.'
      : 'The Bonded Incarnation Rite answers Necrova’s choice. Grave-mist and gold light fold into a steady, living form; she takes Ultima’s hands and smiles in the same familiar voice, entirely herself. The relic witnesses her freedom rather than owning it.';
    toast(`${p.name} receives a corporeal form`);
    openRelationship(id, note);
  }
  function openFamilyPlan(id) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.married || r.children.length) return;
    if (!state.house.owned || !state.house.upgrades.includes('familyRoom')) { openRelationship(id, 'A shared home with a Family Room is needed before planning a family.'); return; }
    openModal(`<div class="modal-head"><div><div class="modal-kicker">FAMILY PLANNING • ${p.name.toUpperCase()} • AGE-APPROPRIATE • NON-PREGNANCY</div><h2>Build a family your way</h2><p class="modal-sub">Ultima and ${p.name} talk through the future. Children are welcomed through adoption or mentorship, never through pregnancy content or combat. Every option is consensual and can wait.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <div class="choice-grid"><button class="choice-button good" data-family-choice="${id}" data-family="adopt"><b>ADOPT A CHILD TOGETHER</b>Begin a careful adoption with trusted adult guardians and the child’s dignity at the center. Reward: a family chapter saved permanently.</button><button class="choice-button good" data-family-choice="${id}" data-family="mentor"><b>ADOPT & MENTOR A YOUNG DUELIST</b>Welcome an adopted child and also mentor a young duelist through supervised, age-appropriate lessons. Reward: a two-child mentorship family.</button></div>
      <div class="duel-actions"><button class="secondary-button" data-close>WAIT UNTIL LATER</button></div>`, 'small');
  }
  function acceptFamily(id, kind) {
    const p = partnerInfo(id), r = state.relationships[id];
    if (!p || !r || !r.married || r.children.length || !state.house.owned || !state.house.upgrades.includes('familyRoom')) return;
    r.children = kind === 'adopt' ? ['their adopted child'] : ['their adopted child', 'their mentored young duelist'];
    r.familyPlan = kind;
    state.majorChoices[`Family: ${p.name}`] = kind;
    save(); updateHud();
    openRelationship(id, kind === 'adopt'
      ? `Ultima and ${p.name} begin the careful adoption process with trusted adult guardians, keeping the child’s dignity and pace at the center. The harbor cottage has a Family Room ready.`
      : `Ultima and ${p.name} begin the adoption process and also welcome a young duelist into a supervised, age-appropriate mentorship. The Family Room is warm and ready.`);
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
  function showTournamentHub(note='') {
    const active = state.activeTournament;
    const cards = Object.values(TOURNAMENTS).map(def => {
      const record = state.tournaments[def.id];
      const isActive = active && active.id === def.id;
      const bracket = def.rounds.map((r,i) => {
        const cls = record.champion || (isActive && i < active.round) ? 'done' : (isActive && i === active.round ? 'current' : '');
        return `<span class="${cls}">${i+1}. ${esc(r.name)}</span>${i<def.rounds.length-1?'<em>›</em>':''}`;
      }).join('');
      const action = isActive
        ? `<button class="primary-button" data-tournament-next="${def.id}">CONTINUE ROUND ${active.round+1} • ${esc(def.rounds[active.round].name.toUpperCase())}</button>`
        : `<button class="primary-button" data-tournament-enter="${def.id}" ${active?'disabled':''}>${active?'FINISH CURRENT BRACKET FIRST':`ENTER • ${def.entryChips} ✦`}</button>`;
      return `<article class="tournament-card ${record.champion?'champion':''}"><div class="tournament-top"><div><h3>${esc(def.name)}</h3><p>${esc(def.desc)}</p></div><div>${record.champion?`<span class="tag gold">CHAMPION ×${record.wins}</span>`:isActive?`<span class="tag teal">RUNNING</span>`:'<span class="tag">OPEN</span>'}</div></div>
        <div class="bracket">${bracket}</div>
        <div class="prize-line"><span class="tag gold">ENTRY ${def.entryChips} ✦</span><span class="tag teal">PRIZE ${def.prizeChips} ✦</span><span class="tag">◈ ${def.prizeMoney}</span><span class="tag violet">${esc(relicById(def.item).name)}</span><span class="tag">${esc(cardPool[def.prizeCard].name)}</span></div>
        <div class="duel-actions" style="margin-top:10px">${action}</div>
      </article>`;
    }).join('');
    openModal(`<div class="modal-head"><div><div class="modal-kicker">STARFALL CIRCUIT • THREE TOURNAMENTS • STAR CHIPS ARE TOURNAMENT-ONLY</div><h2>Tournament Circuit</h2><p class="modal-sub">Entry is paid in Star Chips from island shrines and previous tournament prizes. Rounds pay duel coins; champions earn coins, cards, Star Chips, and one of the Millennium Key, Scale, or Tauk. Every tournament can be re-entered after a run.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      ${note?`<p class="consent-note">${esc(note)}</p>`:''}
      <div class="tournament-grid">${cards}</div>
      <div class="modal-footer"><span class="footer-note">STAR CHIPS ${state.chips} • DUEL COINS ${state.money} • CHAMPIONSHIPS ${Object.values(state.tournaments).filter(t=>t.champion).length}/3</span><button class="secondary-button" data-duel="steward">DUEL THE STEWARD</button><button class="secondary-button" data-close>BACK TO EXPLORE</button></div>`, 'wide');
  }
  function enterTournament(id) {
    const def = TOURNAMENTS[id];
    if (!def) return;
    if (state.activeTournament) { showTournamentHub(state.activeTournament.id === id ? '' : 'Finish or exit your current tournament bracket before starting another.'); return; }
    if (state.chips < def.entryChips) { showTournamentHub(`You need ${def.entryChips} Star Chips to enter the ${def.name}. You currently have ${state.chips}. Star Chips are found on the isle and awarded by tournaments.`); return; }
    state.chips -= def.entryChips;
    state.activeTournament = {id, round:0};
    save(); updateHud();
    startTournamentMatch(id);
  }
  function startTournamentMatch(id) {
    const def = TOURNAMENTS[id], active = state.activeTournament;
    if (!def || !active || active.id !== id) { showTournamentHub(); return; }
    const r = def.rounds[active.round];
    if (!r) { state.activeTournament = null; save(); updateHud(); showTournamentHub(); return; }
    const opp = {id:`${id}_${r.id}`, name:r.name, title:`${def.name} • Round ${active.round+1}/${def.rounds.length}`, theme:r.theme, passive:r.passive, art:'♛', color:'#caa96b', rewardMoney:r.rewardMoney};
    beginDuel(opp, {context:{type:'tournament', tournamentId:id, round:active.round}});
  }

  // ---------------------------------------------------------------------------
  // Duel engine
  // ---------------------------------------------------------------------------
  let duel = null;
  let pendingDeckSwitch = null;

  function buildNpcDeck(theme) {
    const base = THEME_DECKS[theme] || THEME_DECKS.rare;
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
    let oppMax = 4000 + dm.oppLp;
    if (passive.type === 'lp') oppMax += passive.value || 0;
    let oppAtkBonus = dm.oppAtk;
    if (passive.type === 'atk') oppAtkBonus += passive.value || 0;
    if (passive.name === 'Crown Aura') oppAtkBonus += 100;
    const oppEnergyBonus = passive.type === 'energy' ? (passive.value || 0) : 0;
    const oppDrawBonus = passive.type === 'draw' ? (passive.value || 0) : 0;
    const oppShield = passive.type === 'shield' ? (passive.value || 0) : 0;
    const player = {name:'Ultima', isAI:false, lp:4000, maxLp:4000, deck:buildBattleDeck(theme), hand:[], field:[], energy:0, shield:0, fieldSpell:null, buffs:{}, energyBonus:state.house.upgrades.includes('duelWing')?1:0, atkBonus:0};
    const opponentSide = {name:opponent.name, isAI:true, lp:oppMax, maxLp:oppMax, deck:buildNpcDeck(opponent.theme), hand:[], field:[], energy:0, shield:oppShield, fieldSpell:null, buffs:{}, energyBonus:oppEnergyBonus, drawBonus:oppDrawBonus, atkBonus:oppAtkBonus};
    duel = {opponent, context, player, opponentSide, round:1, turn:'player', over:false, log:[], uid:1};
    if (theme === 'grave' || theme === 'toon') {
      const fs = theme === 'grave' ? {name:'Necrovalley', theme:'grave', bonus:400} : {name:'Toon World', theme:'toon', bonus:400};
      player.fieldSpell = fs;
      duelLog(`Threshold Dominion: ${fs.name} activates automatically on Turn 1.`);
    }
    if (state.house.upgrades.includes('duelWing')) duelLog('Duel Wing passive: +1 energy every turn.');
    drawCards(player, 4 + 1, true);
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
    ai.energy = Math.min(10, 2 + duel.round + (ai.energyBonus || 0));
    ai.field.forEach(m => m.attacked = false);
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
      passive:npc.passive || {name:'None', type:'none', value:0, desc:'No special passive.'}, art:npc.art || '♛', color:npc.color || '#caa96b'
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
    if (ctx.type === 'tournament') tags.push(`<span class="tag gold">${esc(TOURNAMENTS[ctx.tournamentId].short)} • ROUND ${d.round}</span>`);
    if (ctx.type === 'relic') tags.push(`<span class="tag violet">RELIC DUEL • ${esc(relicById(ctx.relic).name.toUpperCase())}</span>`);
    if (ctx.type === 'ceremonial') tags.push('<span class="tag gold">CEREMONIAL DUEL</span>');
    if (state.deckSealed) tags.push('<span class="tag danger">RESERVE DECK</span>');
    const stakes = ctx.type === 'shadow' ? `<div class="duel-stakes"><b>${ai.name}:</b> ${ai.id === 'special' || d.opponent.id === 'special' ? 'Lose: 20% duel coins and one Millennium Item. Win: coins, rare card, Millennium Ring, and reclaimed items.' : 'Lose: advanced decks sealed. Win: coins, rare card, Millennium Rod, and sealed decks restored.'}</div>` : '';
    const hand = p.hand.map((id,i) => {
      const c = cardPool[id];
      const canPlay = d.turn === 'player' && p.energy >= c.cost && (c.type !== 'monster' || p.field.length < 3);
      return `<article class="hand-card"><div class="hc-top"><span class="hc-icon">${c.icon}</span><div><div class="hc-name">${esc(c.name)}</div><div class="hc-meta">${c.type.toUpperCase()} • COST ${c.cost}${c.atk?` • ${c.atk} ATK`:''}</div></div></div><div class="hc-desc">${esc(c.desc)}</div><button class="hc-play ${canPlay?'primary-button':'secondary-button'}" data-play-card="${i}" ${canPlay?'':'disabled'}>${c.type==='monster'?'SUMMON':c.type==='trap'?'SET TRAP':'ACTIVATE'}</button></article>`;
    }).join('');
    const logs = d.log.slice(-8).reverse().map(l=>`<div>${esc(l)}</div>`).join('');
    const pct = (lp,max) => Math.max(0, Math.min(100, lp/max*100));
    openModal(`<div class="duel-top"><div><div class="modal-kicker">DUEL • ${esc(d.opponent.title || '').toUpperCase()}</div><h2>${esc(ai.name)}</h2><div class="duel-badge">${tags.join('')}<span class="tag">TURN ${d.round}</span><span class="tag gold">${d.turn==='player'?'ULTIMA’S TURN':'OPPONENT TURN'}</span>${p.shield?`<span class="tag teal">WARD ${p.shield}</span>`:''}${ai.shield?`<span class="tag danger">AI WARD ${ai.shield}</span>`:''}</div></div><div class="modal-actions" style="margin:0"><button class="secondary-button surrender" data-surrender>SURRENDER</button></div></div>
      ${stakes}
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
    if (ctx.type === 'tournament') return finishTournament(ctx, won);
    if (ctx.type === 'ceremonial') {
      if (won) {
        state.story.ceremonialDone = true;
        state.majorChoices['The Ceremonial Duel'] = 'complete';
        state.reputation += 2;
        const coins = coinBonus(300); state.money += coins; state.duelCount++;
        if (!state.cards.includes(26)) state.cards.push(26);
        save(); updateHud();
        showDuelResult(true, 'The Ceremonial Duel Complete', `Ultima bests Yugi in a duel full of trust rather than bitterness. +${coins} duel coins, Dark Magician added to the collection, +2 Reputation, and the original-arc finale is saved as complete.`, '<button class="primary-button" data-close>CONTINUE</button>');
      } else {
        save(); updateHud();
        showDuelResult(false, 'Yugi wins the ceremonial duel', 'No penalty. Yugi offers his hand and says the rematch is always open; the finale waits for Ultima whenever he is ready.', '<button class="primary-button" data-close>CONTINUE</button>');
      }
      return;
    }
    if (ctx.type === 'shadow') return finishShadow(ctx, won, npc);
    if (ctx.type === 'relic') return finishRelic(ctx, won, npc);
    // normal / friendly Pegasus
    if (!won) {
      save(); updateHud();
      showDuelResult(false, `Duel lost to ${npc?.name || 'the opponent'}`, 'No coins or penalties for a friendly loss. Adjust your deck or try again whenever you choose.', `<button class="primary-button" data-close>CONTINUE</button>${npc && !npc.shadowTier ? `<button class="secondary-button" data-duel="${npc.id}">TRY AGAIN</button>` : ''}`);
      return;
    }
    if (ctx.friendlyPegasus && relicCount() < 3) {
      const coins = coinBonus(Math.round((npc.rewardMoney || 100) * .5));
      state.money += coins;
      save(); updateHud();
      showDuelResult(true, 'Friendly spar won', `Pegasus inclines his head. +${coins} duel coins. No Millennium Item or rescue is possible yet—the estate still requires three Millennium Items for the real game.`, '<button class="primary-button" data-close>CONTINUE</button>');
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
        notes.push('Yugi’s grandfather is freed and the Millennium Eye is claimed.');
      } else notes.push('Pegasus’s gate was not ready for the rescue—three Millennium Items are required.');
    }
    save(); updateHud();
    showDuelResult(true, `${npc.name} defeated`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-duel="${npc.id}">REMATCH</button>`);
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
      save(); updateHud();
      showDuelResult(true, `${npc.name} defeated in a Shadow Game`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-shadow-consent="${npc.id}">FACE AGAIN • STAKES SHOWN</button>`);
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
      save(); updateHud();
      showDuelResult(false, `Shadow Game lost to ${npc.name}`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-shadow-consent="${npc.id}">FACE AGAIN • STAKES SHOWN</button>`);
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
      save(); updateHud();
      showDuelResult(true, `${npc.name} defeated in a relic duel`, notes.join(' '), '<button class="primary-button" data-close>CONTINUE</button>');
    } else {
      if (state.items[item.id]) {
        state.items[item.id] = false;
        addRecovery(item.id, npc.id);
        notes.push(`${npc.name} reclaims the ${item.name}. It can be recovered by challenging ${npc.name} to another relic duel.`);
      } else {
        addRecovery(item.id, npc.id);
        notes.push(`${item.name} remains with ${npc.name}. Try again whenever you choose.`);
      }
      save(); updateHud();
      showDuelResult(false, `${npc.name} wins the relic duel`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-relic-duel="${item.id}">TRY AGAIN</button>`);
    }
  }

  function finishTournament(ctx, won) {
    const def = TOURNAMENTS[ctx.tournamentId], active = state.activeTournament;
    if (!def || !active) { showTournamentHub(); return; }
    if (won) {
      const r = def.rounds[active.round];
      const coins = coinBonus(r.rewardMoney || 50); state.money += coins;
      const notes = [`Round ${active.round+1} won: +${coins} duel coins.`];
      active.round++;
      if (active.round >= def.rounds.length) {
        const firstTitle = !state.tournaments[def.id].champion;
        state.tournaments[def.id].champion = true;
        state.tournaments[def.id].wins = (state.tournaments[def.id].wins || 0) + 1;
        state.chips += def.prizeChips; notes.push(`+${def.prizeChips} Star Chips (tournament prize).`);
        const prize = coinBonus(def.prizeMoney); state.money += prize; notes.push(`+${prize} duel coins (champion prize).`);
        if (def.prizeCard !== undefined && !state.cards.includes(def.prizeCard)) { state.cards.push(def.prizeCard); notes.push(`${cardPool[def.prizeCard].name} added to your collection.`); }
        if (acquireItem(def.item, true)) notes.push(`${relicById(def.item).name} claimed.`);
        state.activeTournament = null;
        save(); updateHud();
        showDuelResult(true, `${def.name} Champion!`, notes.join(' '), `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-open-tournaments>TOURNAMENT HUB</button>`);
      } else {
        save(); updateHud();
        showDuelResult(true, `Round ${active.round} won`, notes.join(' '), `<button class="primary-button" data-tournament-next="${def.id}">NEXT MATCH →</button><button class="secondary-button" data-close>LATER</button>`);
      }
    } else {
      state.activeTournament = null; save(); updateHud();
      showDuelResult(false, 'Eliminated', 'No prize this attempt and the entry Star Chips are spent. No chapters are lost; you can re-enter the tournament whenever you have enough Star Chips.', `<button class="primary-button" data-close>CONTINUE</button><button class="secondary-button" data-open-tournaments>TOURNAMENT HUB</button>`);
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
      if(npcs.some(n=>Math.hypot(n.x-x,n.y-y)<95)) continue;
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
  }
  function isWalkable(x,y) {
    if(((x-1100)/965)**2 + ((y-750)/610)**2 > .93) return false;
    for(const b of BLOCKERS) if(Math.hypot(x-b.x,y-b.y)<b.r) return false;
    for(const t of TREES) if(Math.hypot(x-t.x,y-(t.y+6))<13) return false;
    return true;
  }
  function zoneAt(x,y) {
    for(const z of ZONES) if(Math.hypot(x-z.x,y-z.y)<z.r) return z.name;
    return 'STARFALL ISLES';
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
    drawShopBuilding(620,950); drawHouseBuilding(HOUSE_DEF.x,HOUSE_DEF.y); drawArena(); drawShrine(); drawEstate(); drawDocks(); drawRuins();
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
  function drawMini() {
    miniCtx.clearRect(0,0,176,120);
    miniCtx.fillStyle = '#173e47'; miniCtx.fillRect(0,0,176,120);
    miniCtx.fillStyle = '#c9b47e'; miniCtx.beginPath(); miniCtx.ellipse(88,60,80,52,-.04,0,TAU); miniCtx.fill();
    miniCtx.fillStyle = '#577a53'; miniCtx.beginPath(); miniCtx.ellipse(88,60,75,48,-.04,0,TAU); miniCtx.fill();
    const px = x => x / WORLD_W * 176, py = y => y / WORLD_H * 120;
    miniCtx.fillStyle = '#94d1b9'; miniCtx.beginPath(); miniCtx.arc(px(1180),py(1020),3,0,TAU); miniCtx.fill();
    miniCtx.fillStyle = '#e6a0ad'; for(const s of DATE_SPOTS){ miniCtx.beginPath(); miniCtx.arc(px(s.x),py(s.y),2,0,TAU); miniCtx.fill(); }
    for(const n of npcs){ miniCtx.fillStyle = n.shadowTier ? '#b8a5d0' : n.partner ? '#f0bfca' : '#f1a98b'; miniCtx.beginPath(); miniCtx.arc(px(n.x),py(n.y),2.2,0,TAU); miniCtx.fill(); }
    for(let i=0;i<CHIPS.length;i++) if(!state.chipsFound.includes(i)){ miniCtx.fillStyle = '#f3d277'; miniCtx.beginPath(); miniCtx.arc(px(CHIPS[i].x),py(CHIPS[i].y),1.8,0,TAU); miniCtx.fill(); }
    const pulse = 2.6 + Math.sin(performance.now()/300)*.8;
    miniCtx.fillStyle = '#fff6d8'; miniCtx.beginPath(); miniCtx.arc(px(state.x),py(state.y),pulse,0,TAU); miniCtx.fill();
    miniCtx.strokeStyle = 'rgba(255,255,255,.5)'; miniCtx.lineWidth = 1; miniCtx.stroke();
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

  function updateNpcs(t) {
    for (const n of npcs) {
      const h = npcHomes.get(n.id);
      // Each NPC keeps a living, non-time-gated routine around their post.
      n.x = h.x + Math.cos(t * h.speed + h.phase) * 12;
      n.y = h.y + Math.sin(t * h.speed * .8 + h.phase) * 7;
    }
  }

  function refreshLocation(force=false) {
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
      if (dist <= max && (!best || dist < best.dist)) best = Object.assign({dist}, obj);
    };
    for (const n of npcs) {
      const dist = Math.hypot(n.x - state.x, n.y - state.y);
      let label = `Talk to ${n.name}`;
      if (n.partner) label = `Spend time with ${n.name}`;
      else if (n.shadowTier) label = `Face ${n.name}`;
      else if (n.steward) label = 'Visit the Tournament Steward';
      else if (n.shop) label = 'Talk to Ivy or browse her shop';
      consider(dist, 84, {type:'npc', id:n.id, label});
    }
    consider(Math.hypot(620 - state.x, 964 - state.y), 96, {type:'shop', label:'Browse Ivy’s Card Shop'});
    consider(Math.hypot(HOUSE_DEF.x - state.x, HOUSE_DEF.y + 20 - state.y), 106, {type:'house', label: state.house.owned ? 'Enter your cottage' : 'Inspect the cottage for sale'});
    consider(Math.hypot(1390 - state.x, 1278 - state.y), 92, {type:'tournament', label:'Enter the Tournament Grounds'});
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
    if (t.type === 'npc') openNpc(npcById(t.id));
    else if (t.type === 'shop') showShop();
    else if (t.type === 'house') openHouse();
    else if (t.type === 'tournament') showTournamentHub();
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
      pill.innerHTML = `<kbd>E</kbd><span>${esc(t.label)}</span>`;
    }
    if (touchBtn) {
      touchBtn.textContent = t.type === 'npc' ? (npcById(t.id)?.partner ? 'TALK' : 'TALK')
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
    lastZone = ''; lastHint = ''; saveTimer = 0;
    $('#startScreen').hidden = true;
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

  function openNewGameConfirm() {
    openModal(`<div class="modal-head"><div><div class="modal-kicker">NEW JOURNEY • EXISTING SAVE</div><h2>Begin a new journey?</h2><p class="modal-sub">A saved journey already exists in this browser. Starting a new one replaces that save, including all permanent choices and relationships.</p></div><button class="close-modal" data-close aria-label="Close">×</button></div>
      <p class="consent-note">Selected difficulty for the new journey: <b>${esc(DIFFICULTIES[selectedDifficulty]?.name || 'Standard')}</b>.</p>
      <div class="duel-actions"><button class="secondary-button" data-close>KEEP EXISTING SAVE</button><button class="primary-button" data-newgame-confirm>BEGIN NEW JOURNEY</button></div>`, 'small');
  }

  // ---------------------------------------------------------------------------
  // Event wiring
  // ---------------------------------------------------------------------------
  function setupButtons() {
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
    if (cont) cont.addEventListener('click', () => startGame(true));
    const newBtn = $('#newGameButton');
    if (newBtn) newBtn.addEventListener('click', () => {
      sfx('click');
      if (hasSave) openNewGameConfirm();
      else startGame(false);
    });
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

    if (has('data-newgame-confirm')) { startGame(false); return; }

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
      sfx('duel');
      beginDuel(npcById('yugi'), {context:{type:'ceremonial', npcId:'yugi'}});
      return;
    }
    if (has('data-yugi-choice')) { sfx('page'); resolveYugiChoice(get('data-yugi-choice')); return; }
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

    if (has('data-deck')) { sfx('click'); selectDeck(get('data-deck')); return; }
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
      if (!modalOpen() && !duel) checkChips();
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
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 150));
    window.addEventListener('beforeunload', () => { if (running) save(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) save(); });
    requestAnimationFrame(loop);
  }

  init();
})();
