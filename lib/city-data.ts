import { getResolvedLocationName } from '@/lib/location-names'
import { getLocalShopNames } from '@/lib/settlement-lore'

export interface CityLocation {
  id: string
  name: string
  subtitle: string
  description: string
  image: string
}

export interface CityData {
  name: string
  description: string
  coverImage: string
  locations: CityLocation[]
}

export function getCityData(cityName: string): CityData | null {
  const isMegapolis = Boolean(cityName && cityName.toLowerCase().includes('megapolis'))
  const resolvedName = getResolvedLocationName('city', cityName)
  const shops = getLocalShopNames(isMegapolis ? 'megapolis' : 'city', resolvedName)

  if (isMegapolis) {
    return {
      name: resolvedName,
      description: "A grand walled capital of the Valoreth frontier with six busy guild districts and steady Ether trade.",
      coverImage: "/images/locations/city.webp",
      locations: [
        {
          id: "marketplace-weapons",
          name: shops.weapons,
          subtitle: "Blades, bows, and steel",
          description: "Compare well-balanced swords and bows forged for deep runs in the Dungeon Keep.",
          image: "/images/locations/embers-anvil.webp"
        },
        {
          id: "marketplace-armor",
          name: shops.armor,
          subtitle: "Shields and heavy plate",
          description: "Pick up sturdy shields and fitted armour built to shrug off King Necrion's toughest sentries.",
          image: "/images/locations/royal-stables.webp"
        },
        {
          id: "marketplace-potions",
          name: shops.potions,
          subtitle: "Potions and daily elixirs",
          description: "Stock up on health potions, mana draughts, and fresh herbal brews from the Grand Apotheca.",
          image: "/images/locations/kingdom-marketplace.webp"
        },
        {
          id: "marketplace-scrolls",
          name: shops.scrolls,
          subtitle: "Charters and parchments",
          description: "Find streak recovery scrolls, scholar notes, and neatly inked spells from Castle Valoreth.",
          image: "/images/headers/allies-header.webp"
        },
        {
          id: "marketplace-artifacts",
          name: shops.artifacts,
          subtitle: "Wonders of older eras",
          description: "Inspect rare keepsakes and oddities recovered from beyond the fog of The Unfinished.",
          image: "/images/locations/kingdom-marketplace.webp"
        },
        {
          id: "marketplace-food",
          name: shops.food,
          subtitle: "Rations and hearth fare",
          description: "Gather warm loaves, travel rations, and treats for your citizens and guardian pets.",
          image: "/images/headers/allies-header.webp"
        }
      ]
    };
  }

  return {
    name: resolvedName,
    description: "A proud frontier city under Castle Valoreth, keeping the trade roads bright against the fog of The Unfinished.",
    coverImage: "/images/locations/city.webp",
    locations: [
      {
        id: "tavern",
        name: shops.tavern,
        subtitle: "Warm hearth and frontier news",
        description: "Trade stories over spiced broth, catch up on rumours from Castle Valoreth, or challenge a rival to a friendly duel.",
        image: "/images/headers/allies-header.webp"
      },
      {
        id: 'marketplace',
        name: shops.marketplace,
        subtitle: "Valoreth caravan square",
        description: "Browse Ether-carried cargo, rare relics, alchemy supplies, and travel scrolls brought in from across the realm.",
        image: '/images/locations/kingdom-marketplace.webp'
      },
      {
        id: "embers-anvil",
        name: shops.forge,
        subtitle: "Dragonfire smithy",
        description: "A loud, soot-warmed forge where weapons and shields are tempered for heroes heading down into the Dungeon Keep.",
        image: "/images/locations/embers-anvil.webp"
      },
      {
        id: 'royal-stables',
        name: shops.stables,
        subtitle: "Prized mounts and warhorses",
        description: "Home to the swift horses and hardy mounts that carry Valoreth couriers across the outer frontier.",
        image: "/images/locations/royal-stables.webp"
      }
    ]
  };
}
