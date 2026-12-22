# Laser mechanics

Beams travel on an 8-direction grid. A mirror with angle k sends an incoming beam
in direction `(k - dir) mod 8`. Splitters pass the beam through and also reflect it.
Filters recolour a beam. A receiver lights only when a beam of its own colour arrives.
Doors open while all their receivers stay lit.
