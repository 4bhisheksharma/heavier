export interface Thing {
  /** Also the name of its picture. */
  id: string
  name: string
  /** A typical weight, in kilograms. */
  kg: number
  /** One true sentence about it. */
  fact: string
  /** 1 if it's heavier than people expect, -1 if it's lighter. */
  trick?: 1 | -1
}

/** Weights are typical or record values. Pairs that sit closer than `CLOSEST` are never shown together. */
export const things: Thing[] = [
  { id: 'ant', name: 'A worker ant', kg: 3e-6, fact: 'It can carry many times its own weight.' },
  { id: 'mosquito', name: 'A mosquito', kg: 2.5e-6, fact: 'After a meal of blood, it weighs two or three times as much.' },
  { id: 'droplet', name: 'A big raindrop', kg: 3.4e-5, fact: 'This one is 4 mm wide. Much bigger, and it would break up as it falls.', trick: 1 },
  { id: 'lady-beetle', name: 'A ladybird', kg: 2.6e-5, fact: 'It can eat 5,000 greenfly in its life.' },
  { id: 'honeybee', name: 'A honeybee', kg: 1e-4, fact: 'Ten of them weigh one gram.' },
  { id: 'butterfly', name: 'A monarch butterfly', kg: 5e-4, fact: 'Some fly 4,000 km to spend the winter in Mexico.', trick: -1 },
  { id: 'page-facing-up', name: 'A sheet of A4 paper', kg: 0.005, fact: 'Sixteen sheets make one square metre, which weighs 80 grams.', trick: 1 },
  { id: 'strawberry', name: 'A strawberry', kg: 0.015, fact: 'Those seeds on the outside are its real fruits.' },
  { id: 'mouse', name: 'A house mouse', kg: 0.02, fact: 'It can squeeze through a gap as wide as a pencil.' },
  { id: 'egg', name: 'A hen’s egg', kg: 0.06, fact: 'The shell is only about a tenth of it.' },
  { id: 'lemon', name: 'A lemon', kg: 0.1, fact: 'Lemons are a cross between a bitter orange and a citron.' },
  { id: 'baseball', name: 'A baseball', kg: 0.145, fact: 'More than 300 metres of yarn is wound up inside.' },
  { id: 'red-apple', name: 'An apple', kg: 0.18, fact: 'About a quarter of it is air, which is why apples float.' },
  { id: 'mobile-phone', name: 'A smartphone', kg: 0.19, fact: 'There’s about 0.03 grams of gold in it.' },
  { id: 'baguette-bread', name: 'A baguette', kg: 0.25, fact: '“Baguette” is French for stick.' },
  { id: 'running-shoe', name: 'A running shoe', kg: 0.27, fact: 'The lightest marathon shoes weigh about half as much.' },
  { id: 'anatomical-heart', name: 'Your heart', kg: 0.3, fact: 'It beats about 100,000 times a day.', trick: -1 },
  { id: 'rat', name: 'A brown rat', kg: 0.32, fact: 'Rats laugh when they’re tickled, but too high for us to hear.' },
  { id: 'soccer-ball', name: 'A football', kg: 0.43, fact: 'The rules allow 410 to 450 grams, and nothing else.' },
  { id: 'violin', name: 'A violin', kg: 0.45, fact: 'A bow weighs only about 60 grams.', trick: -1 },
  { id: '1st-place-medal', name: 'An Olympic gold medal', kg: 0.529, fact: 'From Paris 2024. Only 6 grams of it is gold.', trick: 1 },
  { id: 'basketball', name: 'A basketball', kg: 0.62, fact: 'The first game, in 1891, was played with a football.' },
  { id: 'hedgehog', name: 'A hedgehog', kg: 0.8, fact: 'It has at least 5,000 spines.' },
  { id: 'bread', name: 'A loaf of bread', kg: 0.8, fact: 'The dough loses about a tenth of its weight in the oven.' },
  { id: 'trumpet', name: 'A trumpet', kg: 1.1, fact: 'Unrolled, its tube would be about 1.5 metres long.' },
  { id: 'cricket-game', name: 'A cricket bat', kg: 1.2, fact: 'The rules limit a bat’s size but not its weight.' },
  { id: 'brain', name: 'Your brain', kg: 1.35, fact: 'It’s 2% of your weight and uses 20% of your energy.', trick: 1 },
  { id: 'laptop', name: 'A laptop', kg: 1.5, fact: 'One of the first portable computers, in 1981, weighed 11 kg.' },
  { id: 'crown', name: 'The British coronation crown', kg: 2.2, fact: 'Kings and queens wear it on the day they’re crowned, and not again.', trick: 1 },
  { id: 'saxophone', name: 'An alto saxophone', kg: 2.5, fact: 'It’s made of brass, but it counts as a woodwind.' },
  { id: 'flamingo', name: 'A flamingo', kg: 3, fact: 'The pink comes from what it eats.', trick: -1 },
  { id: 'baby', name: 'A newborn baby', kg: 3.3, fact: 'Most babies weigh twice this after five months.' },
  { id: 'guitar', name: 'An electric guitar', kg: 3.8, fact: 'It’s solid wood. An acoustic one weighs about half.' },
  { id: 'cat', name: 'A house cat', kg: 4.5, fact: 'It sleeps for about two thirds of its life.' },
  { id: 'eagle', name: 'A bald eagle', kg: 4.8, fact: 'The biggest nest one pair built weighed about two tonnes.', trick: -1 },
  { id: 'sloth', name: 'A sloth', kg: 5, fact: 'It climbs down from its tree about once a week, to poo.' },
  { id: 'trophy', name: 'The football World Cup', kg: 6.175, fact: 'It’s 18-carat gold, and less than 37 cm tall.', trick: 1 },
  { id: 'bicycle', name: 'A Tour de France bike', kg: 6.8, fact: 'That’s as light as the rules allow.', trick: -1 },
  { id: 'bowling', name: 'The heaviest bowling ball', kg: 7.26, fact: 'The rules stop at 16 pounds.' },
  { id: 'dollar-banknote', name: 'A million dollars in $100 notes', kg: 10, fact: 'Every US banknote weighs one gram, so that’s 10,000 grams.', trick: -1 },
  { id: 'accordion', name: 'A full-size accordion', kg: 11, fact: 'It has 41 keys for one hand and 120 buttons for the other.', trick: 1 },
  { id: 'swan', name: 'A mute swan', kg: 11.5, fact: 'It’s one of the heaviest birds that can fly.' },
  { id: 'beaver', name: 'A beaver', kg: 20, fact: 'Its front teeth never stop growing.' },
  { id: 'luggage', name: 'A suitcase at the airline limit', kg: 23, fact: 'Go over 23 kg and most airlines charge extra.' },
  { id: 'otter', name: 'A sea otter', kg: 30, fact: 'It has the thickest fur of any animal.' },
  { id: 'dog', name: 'A Labrador', kg: 31, fact: 'About a quarter of them have a gene that makes them hungrier.' },
  { id: 'penguin', name: 'An emperor penguin', kg: 32, fact: 'Fathers stand for two months with the egg on their feet.', trick: 1 },
  { id: 'leopard', name: 'A leopard', kg: 60, fact: 'It can pull prey as heavy as itself up a tree.' },
  { id: 'kangaroo', name: 'A big red kangaroo', kg: 85, fact: 'It can’t easily walk backwards.' },
  { id: 'motor-scooter', name: 'A scooter', kg: 110, fact: 'Vespa, the most famous make, is Italian for wasp.' },
  { id: 'astronaut', name: 'A spacesuit', kg: 145, fact: 'With nobody inside. In orbit it weighs nothing, but it’s still as hard to push.', trick: 1 },
  { id: 'gorilla', name: 'A silverback gorilla', kg: 160, fact: 'It eats about 20 kg of plants a day.' },
  { id: 'llama', name: 'A llama', kg: 150, fact: 'If you load it too heavily, it sits down and refuses to move.' },
  { id: 'motorcycle', name: 'A sports motorbike', kg: 200, fact: 'A MotoGP racing bike can weigh as little as 157 kg.' },
  { id: 'dolphin', name: 'A bottlenose dolphin', kg: 210, fact: 'It sleeps with half of its brain at a time.' },
  { id: 'tiger', name: 'A Bengal tiger', kg: 220, fact: 'No two tigers have the same stripes.' },
  { id: 'turtle', name: 'A giant tortoise', kg: 250, fact: 'Some have lived for more than 150 years.' },
  { id: 'pig', name: 'A farm pig', kg: 250, fact: 'It can hardly sweat, so it rolls in mud to keep cool.', trick: 1 },
  { id: 'person-lifting-weights', name: 'The record clean and jerk', kg: 267, fact: 'Lasha Talakhadze of Georgia lifted it over his head in 2021.' },
  { id: 'full-moon', name: 'All of Apollo’s Moon rock', kg: 382, fact: 'It took six landings to bring that much home.' },
  { id: 'crocodile', name: 'A saltwater crocodile', kg: 450, fact: 'It has the strongest bite ever measured in a living animal.' },
  { id: 'musical-keyboard', name: 'A concert grand piano', kg: 480, fact: 'Its strings pull on the frame with a force of about 20 tonnes.', trick: 1 },
  { id: 'squid', name: 'The biggest squid ever caught', kg: 495, fact: 'It’s a colossal squid, caught off Antarctica in 2007.', trick: 1 },
  { id: 'camel', name: 'A camel', kg: 500, fact: 'The hump is fat, not water.' },
  { id: 'horse', name: 'A horse', kg: 520, fact: 'It can sleep standing up.' },
  { id: 'cow', name: 'A dairy cow', kg: 680, fact: 'She drinks about a bathful of water a day.', trick: 1 },
  { id: 'racing-car', name: 'A Formula 1 car', kg: 768, fact: 'That’s the 2026 minimum. It includes the driver but no fuel.', trick: -1 },
  { id: 'bison', name: 'An American bison', kg: 900, fact: 'It can jump nearly two metres straight up.' },
  { id: 'automobile', name: 'A small city car', kg: 950, fact: 'The biggest pumpkin ever grown weighs half as much again.', trick: -1 },
  { id: 'shark', name: 'A great white shark', kg: 1000, fact: 'It doesn’t have a single bone. Its skeleton is cartilage.' },
  { id: 'giraffe', name: 'A giraffe', kg: 1200, fact: 'It has seven bones in its neck, the same as you.' },
  { id: 'helicopter', name: 'A rescue helicopter, empty', kg: 1240, fact: 'One like this landed on top of Everest in 2005.', trick: -1 },
  { id: 'jack-o-lantern', name: 'The biggest pumpkin ever grown', kg: 1431.5, fact: 'It was grown in Rhode Island and weighed in October 2026.', trick: 1 },
  { id: 'hippopotamus', name: 'A hippo', kg: 1600, fact: 'It can’t really swim. It walks along the bottom.' },
  { id: 'cactus', name: 'An old saguaro cactus', kg: 2100, fact: 'Most of that is water. It can live for 150 years.', trick: 1 },
  { id: 'rhinoceros', name: 'A one-horned rhino', kg: 2200, fact: 'Nepal counted 752 of them in 2021.' },
  { id: 'elephant', name: 'A bull African elephant', kg: 6000, fact: 'It’s the heaviest animal on land.' },
  { id: 'mammoth', name: 'A woolly mammoth', kg: 6000, fact: 'Some were still alive when the pyramids were built.' },
  { id: 't-rex', name: 'A T. rex', kg: 8000, fact: 'It lived closer in time to us than to Stegosaurus.' },
  { id: 'telescope', name: 'The Hubble Space Telescope', kg: 12200, fact: 'It’s about as big as a bus, and about as heavy as one.' },
  { id: 'bus', name: 'A city bus, empty', kg: 12000, fact: 'With 80 people on board, it’s about 17 tonnes.' },
  { id: 'bell', name: 'Big Ben', kg: 13760, fact: 'Big Ben is the bell, not the tower.', trick: 1 },
  { id: 'rock', name: 'A Stonehenge stone', kg: 25000, fact: 'The big ones were dragged about 25 km.' },
  { id: 'anchor', name: 'An aircraft carrier’s anchor', kg: 27200, fact: 'Each link of its chain weighs as much as two people.', trick: 1 },
  { id: 'spouting-whale', name: 'A bull sperm whale', kg: 43000, fact: 'Its brain is the biggest of any animal, at about 8 kg.' },
  { id: 'comet', name: 'The biggest meteorite ever found', kg: 60000, fact: 'It’s called Hoba, and it still lies where it fell in Namibia.' },
  { id: 'sauropod', name: 'The biggest dinosaur', kg: 70000, fact: 'Argentinosaurus. We only have a few bones, so this is an estimate.' },
  { id: 'moai', name: 'A giant Easter Island statue', kg: 86000, fact: 'The heaviest one ever raised. They moved it without wheels, metal or animals.', trick: 1 },
  { id: 'locomotive', name: 'The Flying Scotsman engine', kg: 97800, fact: 'In 1934 it was the first steam engine officially timed at 100 mph.' },
  { id: 'whale', name: 'A blue whale', kg: 140000, fact: 'It’s the heaviest animal known to have lived.', trick: 1 },
  { id: 'airplane', name: 'An empty jumbo jet', kg: 180000, fact: 'With fuel and people on board, it can weigh more than twice that.', trick: 1 },
  { id: 'statue-of-liberty', name: 'The Statue of Liberty', kg: 254000, fact: 'Her copper skin is less than 3 mm thick.', trick: -1 },
  { id: 'satellite', name: 'The International Space Station', kg: 420000, fact: 'It was put together in orbit, over about 40 flights.', trick: 1 },
  { id: 'cloud', name: 'A fluffy white cloud', kg: 500000, fact: 'One a kilometre wide holds about 500 tonnes of water, in drops too small to fall.', trick: 1 },
  { id: 'high-speed-train', name: 'A 16-car bullet train', kg: 715000, fact: 'It has seats for more than 1,300 people.' },
  { id: 'evergreen-tree', name: 'The trunk of the biggest tree', kg: 1256000, fact: 'General Sherman, a giant sequoia in California.', trick: 1 },
  { id: 'person-swimming', name: 'The water in an Olympic pool', kg: 2500000, fact: 'It’s 50 metres long, 25 wide and 2 deep.', trick: 1 },
  { id: 'rocket', name: 'A Moon rocket, full of fuel', kg: 2800000, fact: 'Saturn V burned about three quarters of that in three minutes.' },
  { id: 'tokyo-tower', name: 'Tokyo Tower', kg: 4000000, fact: 'It’s taller than the Eiffel Tower, but not much more than half as heavy.', trick: -1 },
  { id: 'ship', name: 'The Titanic', kg: 53000000, fact: 'In 1912 it was the biggest ship afloat.' },
  { id: 'coin', name: 'All the gold ever mined', kg: 220000000, fact: 'Melted together, it would make a cube about 22 metres wide.', trick: 1 },
  { id: 'bridge-at-night', name: 'The Golden Gate Bridge', kg: 380800000, fact: 'Its two main cables hold about 129,000 km of wire.' },
]

/** The heavier of any pair weighs at least this many times the lighter. */
export const CLOSEST = 1.25

const known = new Map(things.map((thing) => [thing.id, thing]))
export const thing = (id: string) => known.get(id)

const number = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 })
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

/** A weight as a number and a unit, such as ['430', 'grams']. */
export function weigh(kg: number): [string, string] {
  if (kg < 5e-5) return [number.format(kg * 1e6), 'milligrams']
  if (kg < 0.01) return [number.format(kg * 1000), kg === 0.001 ? 'gram' : 'grams']
  if (kg < 1) return [whole.format(kg * 1000), 'grams']
  if (kg < 1000) return [number.format(kg < 20 ? kg : Math.round(kg)), 'kg']
  return [number.format(kg < 20000 ? kg / 1000 : Math.round(kg / 1000)), kg === 1000 ? 'tonne' : 'tonnes']
}

/** 0 for the lightest thing here, 1 for the heaviest. Every step up is the same number of times heavier. */
export const heft = (kg: number) => Math.min(1, Math.max(0, (Math.log10(kg) + 5.6) / 14.2))
