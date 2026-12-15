<script lang="ts"></script>

<!-- Dibujos compartidos por todas las cartas: se definen una vez y se reutilizan con <use>. -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="s-oro" viewBox="0 0 48 48">
      <polygon points="16,3 32,3 45,16 45,32 32,45 16,45 3,32 3,16" fill="#d9a441" stroke="#f3d88c" stroke-width="1.6" />
      <polygon points="17.5,7 30.5,7 41,17.5 41,30.5 30.5,41 17.5,41 7,30.5 7,17.5" fill="#e6bd6c" />
      <polygon points="17.5,7 30.5,7 41,17.5 13,39 7,30.5 7,17.5" fill="#f1d391" opacity="0.75" />
    </symbol>
    {#each [['a', '#a8324e'], ['b', '#2f7d57'], ['c', '#2f6f8f']] as [k, wine]}
      <symbol id="s-copa-{k}" viewBox="0 0 48 48">
        <path d="M10 5H38L43 19Q43 31 24 33Q5 31 5 19Z" fill="#d9a441" />
        <path d="M6.5 16H41.8L43 19Q43 31 24 33Q5 31 5 19Z" fill={wine} />
        <path d="M10 5L24 16L38 5M5 19L24 16L43 19M24 16L17 32M24 16L33 31" fill="none" stroke="#f3d88c" stroke-width="1" opacity="0.8" />
        <path d="M10 5H38L43 19Q43 31 24 33Q5 31 5 19Z" fill="none" stroke="#f3d88c" stroke-width="1.6" />
        <path d="M21 33H27L28 40H36L38 45H10L12 40H20Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2" />
      </symbol>
    {/each}
    <symbol id="s-espada" viewBox="0 0 48 48">
      <polygon points="24,1 28.5,8 28.5,30 19.5,30 19.5,8" fill="#a9cfe0" />
      <polygon points="24,1 28.5,8 28.5,30 24,30" fill="#86b3c8" />
      <rect x="13" y="29.5" width="22" height="4.5" rx="2" fill="#5a4320" />
      <polygon points="24,27.5 28,31.8 24,36 20,31.8" fill="#e3b45a" />
      <rect x="21.3" y="34" width="5.4" height="9" fill="#7a5a2c" />
      <circle cx="24" cy="44.5" r="3" fill="#e3b45a" />
    </symbol>
    {#each [['a', '#2c6b3f', '#63b877'], ['b', '#7a2f4a', '#c9668a']] as [k, fill, line]}
      <symbol id="s-basto-{k}" viewBox="0 0 48 48">
        <path d="M24 2C34 7 37 20 31 33L28 46H20L17 33C11 20 14 7 24 2Z" fill={fill} stroke={line} stroke-width="1.8" stroke-linejoin="round" />
        <path d="M24 9V40M24 16L29 12M24 23L19 19M24 30L29 26" fill="none" stroke={line} stroke-width="1.2" opacity="0.8" />
      </symbol>
    {/each}
    <symbol id="s-comodin" viewBox="0 0 48 48">
      <polygon points="24,1 29,15 43,10 34,22 47,24 34,26 43,38 29,33 24,47 19,33 5,38 14,26 1,24 14,22 5,10 19,15" fill="#d9a441" stroke="#f3d88c" stroke-width="1.2" />
      <polygon points="24,12 34,24 24,36 14,24" fill="#a8324e" />
      <polygon points="24,12 34,24 24,36" fill="#2f7d57" />
      <polygon points="24,12 34,24 24,36 14,24" fill="none" stroke="#f3d88c" stroke-width="1.2" />
    </symbol>
    <symbol id="s-corona" viewBox="0 0 48 24">
      <path d="M4 22L2 5L14 13L24 2L34 13L46 5L44 22Z" fill="#d9a441" stroke="#f3d88c" stroke-width="1.4" stroke-linejoin="round" />
      <path d="M2 5L14 22M14 13L24 22L34 13M46 5L34 22M24 2V22" fill="none" stroke="#f3d88c" stroke-width="0.8" opacity="0.7" />
    </symbol>
    <symbol id="s-frame" viewBox="0 0 180 250">
      <rect x="1" y="1" width="178" height="248" rx="11" fill="#26241d" />
      <rect x="1" y="1" width="178" height="248" rx="11" fill="url(#g-card)" />
      <rect x="8" y="8" width="164" height="234" rx="5" fill="none" stroke="#b9966e" stroke-width="2.6" />
      <path d="M18 18H66L74 26H106L114 18H162V232H114L106 224H74L66 232H18Z" fill="none" stroke="#4f4737" stroke-width="2" />
    </symbol>
    <symbol id="s-back" viewBox="0 0 180 250">
      <g fill="none" stroke="#4f4737" stroke-width="2">
        <path d="M90 34L150 125L90 216L30 125Z" />
        <path d="M90 62L132 125L90 188L48 125Z" />
        <path d="M18 18L48 62M162 18L132 62M18 232L48 188M162 232L132 188" />
      </g>
      <circle cx="90" cy="125" r="34" fill="#26241d" stroke="#b9966e" stroke-width="2.6" />
      <circle cx="90" cy="125" r="28" fill="none" stroke="#4f4737" stroke-width="1.6" />
    </symbol>
    <linearGradient id="g-num" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.1" stop-color="#fff6d6" />
      <stop offset="0.6" stop-color="#f3d88c" />
      <stop offset="1" stop-color="#d0a24a" />
    </linearGradient>
    <radialGradient id="g-card" cx="0.5" cy="0.42" r="0.75">
      <stop offset="0" stop-color="#3a372c" />
      <stop offset="1" stop-color="#211f19" />
    </radialGradient>
  </defs>
</svg>
