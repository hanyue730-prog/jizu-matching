<template>
  <svg
    class="chip-art"
    viewBox="0 0 540 305"
    fill="none"
    aria-hidden="true"
    stroke-linejoin="round"
    stroke-linecap="round"
  >
    <defs>
      <pattern id="grid" width="28" height="16" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.15" fill="#cbb9a3" />
      </pattern>
      <linearGradient id="plate" x2=".8" y2="1">
        <stop stop-color="#fff9eb" />
        <stop offset="1" stop-color="#f2d5b5" />
      </linearGradient>
      <linearGradient id="die" x1="0" x2="1" y1="0" y2=".5">
        <stop stop-color="#f5b586" />
        <stop offset="1" stop-color="#d88050" />
      </linearGradient>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 5 5 0" stroke="#b66a47" stroke-width=".8" />
      </pattern>
      <radialGradient id="fade">
        <stop offset=".45" stop-color="white" />
        <stop offset="1" stop-color="black" />
      </radialGradient>
      <mask id="mask"><rect width="540" height="305" fill="url(#fade)" /></mask>
      <g id="wire">
        <path
          d="M0 0h90l18 -18h55 M0 11h96l17 -17h73 M0 22h144 M0 33h116l18 18h39 M0 44h105l29 29h21 M0 55h79l25 25v28"
          stroke-width="1.55"
        />
        <g fill="#faf4e9" stroke-width="1.8">
          <circle cx="163" cy="-18" r="3.6" />
          <circle cx="186" cy="-6" r="3" />
          <circle cx="144" cy="22" r="3" />
          <circle cx="173" cy="51" r="4" />
          <circle cx="155" cy="73" r="2.8" />
          <circle cx="104" cy="108" r="3.8" />
        </g>
      </g>
      <g id="pins" stroke="#875139" stroke-width="1.15">
        <path
          v-for="i in 10"
          :key="i"
          :transform="'translate(' + (i - 1) * 11 + ' ' + (i - 1) * 5.95 + ')'"
          d="M0 0v8l-12 7v4l6 3 13-7V4z"
          fill="#d99a6a"
        />
        <path
          v-for="i in 10"
          :key="'p' + i"
          :transform="'translate(' + (i - 1) * 11 + ' ' + (i - 1) * 5.95 + ')'"
          d="M0 0v8l-12 7 6 3 13-7V4z"
          fill="#ffe0b6"
        />
      </g>
    </defs>
    <rect width="540" height="305" fill="url(#grid)" mask="url(#mask)" opacity=".82" />
    <g opacity=".85" stroke="#c38c65">
      <use href="#wire" transform="matrix(.93 -.53 .93 .53 305 146)" />
      <use href="#wire" transform="matrix(-.93 .53 -.93 -.53 232 172)" />
      <use href="#wire" transform="matrix(.91 .5 .91 -.5 315 174)" />
      <use href="#wire" transform="matrix(-.91 -.5 -.91 .5 225 143)" />
    </g>
    <path d="M124 179 270 99 416 179 270 259Z" fill="#c68a5f" opacity=".13" />
    <g stroke="#874a30" stroke-width="1.6">
      <use href="#pins" x="162" y="166" />
      <use href="#pins" transform="translate(378 166) scale(-1 1)" />
      <path d="M141 139 270 70 399 139v21l-129 70-129-70Z" fill="#e2a879" />
      <path d="M270 207v23l129-70v-21Z" fill="#b86d49" />
      <path d="M141 139 270 69 399 139 270 209Z" fill="url(#plate)" />
      <path d="M154 139 270 76 386 139 270 202Z" stroke-width="1.2" />
      <path d="M180 126 270 77 360 126v16l-90 49-90-49Z" fill="#f8d3a8" />
      <path d="M270 175v16l90-49v-16Z" fill="#d39367" />
      <path d="M180 126 270 77 360 126 270 175Z" fill="#fff0d6" />
      <path d="M191 113 270 70 349 113v14l-79 43-79-43Z" fill="#ce8056" />
      <path d="M270 156v14l79-43v-14Z" fill="#a95d3b" />
      <path d="M191 113 270 70 349 113 270 156Z" fill="url(#die)" />
      <path d="M202 113 270 76 338 113 270 150Z" stroke="#fff3db" stroke-width="1.2" />
      <g transform="matrix(1 .54 -1 .54 270 84)" stroke="#fff5e4" stroke-width="1.4">
        <rect width="54" height="54" rx="2" />
        <path d="M31 0v54M0 34h31M0 40h31M31 15h23M31 28h23M31 41h23" />
        <rect x="6" y="6" width="19" height="22" rx="1" />
        <path
          d="M10 10h11v14H10zM36 5h12M36 9h12M36 20h12M36 24h12M36 33h12M36 37h12M36 46h12M36 50h12M5 46h20M5 50h20"
        />
      </g>
      <path d="M142 144 270 214 398 144" stroke-width="1" />
      <path d="M142 148 270 218 398 148" stroke-width=".9" />
      <circle cx="166" cy="139" r="3.2" fill="#bd7951" />
    </g>
    <g fill="#ba6a40">
      <circle cx="85" cy="132" r="3" />
      <circle cx="399" cy="49" r="2.8" />
      <circle cx="436" cy="182" r="3.4" />
      <circle cx="309" cy="264" r="2.6" />
    </g>
  </svg>
</template>
