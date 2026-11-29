# vbs: a pop-up paper world portfolio

Built with the papercraft skill (github.com/xikhar/papercraft, MIT): its kit in `papercraft/lib`, its harness in
`src/harness.js` (unchanged), and this world's own scene in `src/scene.js` (paper spec at the top).

- Eight pop-up dioramas on one kolam-chalked road: workshop (hello), PAM street, StudEase college, QuantumLink towers
  and crystal lattice, the tinkerer's yard, the eagle (about), milestones (experience), the post office (contact).
- The camera glides along the road as you scroll; each place rises from flat on hinges when the camera arrives.
- Text lives in deckled paper panels (real DOM text) that unfold from their crease.

```bash
npm install
npm run dev
npm run build
```
