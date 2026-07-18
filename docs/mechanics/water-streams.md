# Water stream transport (Java 1.21.x)

Shared reference for farms that move mobs with water.
Source: [Minecraft Wiki — Water](https://minecraft.wiki/w/Water).

## The 8-block rule

On flat ground, a water **source block spreads exactly 7 blocks** of flowing
water — 8 water blocks total including the source. Anything standing in that
flow is pushed toward the far end.

Two design consequences used in every farm here:

1. **A 9-wide room needs sources against one wall.** Water placed along wall
   block 1 covers blocks 1–8 and pushes mobs onto block 9 — right where you
   put the collection slot — **without spilling over the edge**, because the
   flow has exhausted its range.
2. **A collection channel can be at most 17 long** with a source at each end
   (8 + hole + 8), pushing everything to the middle.

## Stopping water without stopping mobs

Water never flows past a block, but mobs need to pass. Blocks that **block
water while letting mobs through**:

- **Signs** (any wood type) — used in these farms: a sign at the end of a
  channel stops the water; mobs get carried over it and fall through the
  hole beyond/below it.
- Open fence gates, ladders, and open trapdoors work the same way.

## Fall-damage kill shafts

Fall damage is **1 damage (half heart) per block fallen beyond the third**,
and falling *through water resets fall distance*
([Minecraft Wiki — Fall damage](https://minecraft.wiki/w/Damage#Fall_damage)).
So the drop is measured from where the mob **leaves the water**, and:

| Mob | Health | Drop for ~1 HP left |
|-----|--------|--------------------|
| Skeleton / zombie / creeper | 20 ❤️ ×10 | **22 blocks** |
| Spider | 16 ❤️ ×8 | 18 blocks |

Leaving mobs at half a heart means **any one hit kills** — you get the XP,
and it never wastes time on tough mobs. If mobs die on impact (no XP), your
shaft is one block too tall; if they take two hits, it's one too short.
