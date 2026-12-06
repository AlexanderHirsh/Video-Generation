# Pacemaker — beat seed (starting point for Stage 1; Stage 1 replaces the times with aligned ones)
Times are estimates (word-proportional, snapped to the detected pauses in `inputs/pacemaker/pauses.json`), accuracy about +-2 s. Voice length 102.27 s, 291 words, 30 sentences.

| Beat | Kind | Script (short) | Est. window (s) | Problem figure + animation | Solution figure + animation | Contracts |
|---|---|---|---|---|---|---|
| B01 | hook + solution | Slow, skipping heartbeat. A tiny electrical pulse can make muscle contract. Why not give it a battery? | 0.0-10.3 | Person; heart beats slowly and skips (visible gap) | Battery symbol + small pulse -> heart muscle contracts once | C-04, C-05 |
| B02 | problem + solution | The battery can't time the beat. Add a circuit that releases short pulses, send them down a wire through a vein. | 10.9-20.1 | Battery alone: steady drain/no rhythm, nothing tells it when | Circuit board emitting timed pulses; flexible lead threaded through the vein into the heart | C-01 |
| B03 | problem + solution | Bare metal leaks current. Insulate; leave small metal contacts (electrodes). | 20.8-30.5 | Bare wire in a vein with leak droplets along its length (never touching a wall) | Insulation sleeve slides on; only tip + ring stay exposed; leak stops | C-02, C-03 |
| B04 | problem + solution | Pulse reaches muscle, but the heart moves. Tip gets a tiny screw. | 31.0-38.2 | Heart contracts and the tip slips off the wall | Helix extends and screws into the muscle; tip holds through beats | C-06 |
| B05 | payoff | The muscle contracts. | 38.8-40.0 | - | Pulse at tip -> contraction wave across the ventricle; ECG spike + beat | C-04, C-05 |
| B06 | problem | What if the heart beats on its own just before your pulse? A needless signal. | 40.4-49.4 | Natural beat and device pulse collide (two events almost together) | - | C-05 |
| B07 | solution | Add a sensing circuit; the same wire carries the heart's signals back. | 49.4-55.2 | - | Heart's own signal travels back along the lead into the circuit | C-07 |
| B08 | solution | Each beat restarts a timer; another beat resets it; if it runs out, pulse. | 55.2-62.9 | - | Timer ring: natural beat -> ring resets; ring empties -> pulse and restart | C-08 |
| B09 | problem + solution | Its own pulse could fool the sensor. Sensing stops listening during and just after each pulse. | 63.5-70.3 | Pulse artifact flows back and is mistaken for a beat | Sensing gate closes around each pulse, then reopens | C-09 |
| B10 | problem + solution | Climbing stairs: waiting time too long. Motion sensor shortens the gap. | 70.3-82.3 | Person climbs stairs; heart rate stays low; ring too long | Accelerometer detects motion; ring shortens; paced rate rises | C-10 |
| B11 | problem + solution | Body fluids damage electronics. Seal the circuit + lithium battery in a titanium can, small enough to sit under the skin. | 82.3-94.7 | Fluid droplets attack exposed board | Titanium can seals around circuit + battery; the finished device goes under the skin below the collarbone, lead into the vein | C-11, C-12 |
| B12 | recap | Now the system listens. Waits. Sends a pulse when the next beat doesn't arrive. | 95.1-99.5 | - | Loop diagram on the real device: listen -> wait (ring) -> pulse | C-07, C-08 |
| B13 | end | Congratulations, you've built a pacemaker. | 99.5-102.3 | - | Finished device + person, calm hold | - |

## Script flags (raise to the user in Stage 1; do not edit the script)
1. B01: "A tiny electrical pulse" and later "shocks the person" (earlier plan) conflict. Proposed: show a small local pulse at the lead tip, not a body-wide shock (ACCURACY C-04). Confirm at G1.
2. B02: "send them down a flexible wire threaded through a vein to the heart" needs a clear route (vein -> right atrium -> right ventricle); the script does not name the chambers. Show the route; name nothing extra unless the user wants labels.
3. B05: the script's one-line payoff needs enough visible time (about 1.2 s) to read.
4. B10: "that waiting time" refers to the timer gap; make the ring visible before B10 so the phrase lands (the ring first appears in B08).
5. B11: three ideas in about 12 s (fluids, seal + battery, size under the skin); likely the densest beat. Check the pacing table.
6. Sources: 5 distinct links (NHLBI, FDA P930039, Medtronic, Boston Scientific manual, FDA P090013C). Several sentences cite the same document; map each claim to the specific passage.
7. The script says "your next pulse" in B06 as if the viewer builds the device; the visuals can keep the viewer as the "builder" by showing the parts being assembled on a bench between shots (optional style choice for G2).

## Decisions needed from the user (Stage 1 reply)
- Confirm the local-pulse treatment (flag 1).
- Which side the implant pocket is on is not in the script: use the common left side unless you say otherwise.
- Burned-in captions: yes or no (default: decide from the references at G1).
- Keep the person on screen for most beats or return to them only at scale changes (default: return after every deep dive).
