import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'

/** A fictional permit, with no personal details or links to government services. */
export function CivicPermit() {
  const [step, select] = useState('apply')
  return (
    <div className="permit-scene" data-step={step}>
      <svg className="permit-sheet" aria-hidden="true" viewBox="0 0 300 386" fill="none">
        <defs>
          <linearGradient id="permit-paper" x2=".9" y2="1">
            <stop stopColor="#fffcf1" />
            <stop offset=".6" stopColor="#f7eed8" />
            <stop offset="1" stopColor="#ead9b6" />
          </linearGradient>
          <linearGradient id="permit-foil" x2="1" y2=".7">
            <stop stopColor="#965719" />
            <stop offset=".3" stopColor="#f7d683" />
            <stop offset=".63" stopColor="#bd802f" />
            <stop offset="1" stopColor="#ffdf93" />
          </linearGradient>
          <pattern id="permit-lines" width="80" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q20 -2 40 3 T80 3" stroke="#ba8a4a" strokeWidth=".45" />
          </pattern>
        </defs>
        <rect width="300" height="386" rx="6" fill="url(#permit-paper)" />
        <rect x="12" y="12" width="276" height="362" stroke="#bb934a" />
        <rect x="16" y="16" width="268" height="354" stroke="#bb934a" strokeWidth=".6" />
        <rect x="18" y="18" width="264" height="350" fill="url(#permit-lines)" opacity=".2" />
        <g stroke="#20483b" strokeWidth="3">
          <path d="M34 49L51 38L68 49ZM39 54V69M47 54V69M55 54V69M63 54V69M34 73H68" />
        </g>
        <g fill="#163f35" fontFamily="monospace" fontSize="12">
          <text x="84" y="53" letterSpacing="1.6">
            PUBLIC SERVICES
          </text>
          <text x="84" y="71" opacity=".7">
            SAMPLE / 0048
          </text>
          <text x="32" y="130" fontFamily="Georgia,serif" fontSize="34" letterSpacing="-1.5">
            Building permit
          </text>
          <path stroke="#b59256" d="M34 149H266 M34 253H266" />
          <g fill="#214c41" opacity=".32">
            {[205, 153, 185, 117].map((w, i) => (
              <rect key={w} x="34" y={172 + i * 17} width={w} height="5" rx="2" />
            ))}
          </g>
          <g className="permit-application">
            <text x="34" y="301">
              APPLICATION
            </text>
            <text x="32" y="333" fontSize="28" fontFamily="Georgia">
              Submitted
            </text>
          </g>
          <g className="permit-payment">
            <text x="34" y="301">
              eBirr PAYMENT
            </text>
            <text x="32" y="333" fontSize="28" fontFamily="Georgia">
              Paid
            </text>
            <circle cx="242" cy="308" r="23" fill="#164b3a" />
            <path d="M230 309l8 8 15-19" stroke="#fff4d1" strokeWidth="4" />
          </g>
          <g className="permit-verified">
            <g transform="translate(34 274)">
              <QRCodeSVG
                value="SAMPLE 0048 / Portfolio demo only / No official validity"
                size={74}
                bgColor="transparent"
                fgColor="#14362e"
              />
            </g>
            <g transform="translate(216 309)">
              {Array.from({ length: 30 }, (_, i) => (
                <ellipse
                  key={i}
                  rx="39"
                  ry="44"
                  transform={'rotate(' + i * 6 + ')'}
                  stroke="#b98738"
                  strokeWidth="1"
                />
              ))}
              <circle r="38" fill="url(#permit-foil)" />
              <circle r="31" stroke="#704719" />
              <path d="M-15 0l10 11 21-25" stroke="#674015" strokeWidth="5" />
            </g>
          </g>
        </g>
      </svg>
      <div className="permit-steps" role="group" aria-label="Sample building permit">
        {['Apply', 'Pay', 'Verify'].map((label) => (
          <button
            key={label}
            aria-pressed={step === label.toLowerCase()}
            onClick={() => select(label.toLowerCase())}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {step === 'apply'
          ? 'A resident submits a building permit application.'
          : step === 'pay'
            ? 'The platform records the eBirr payment against the application.'
            : 'Once approved, the permit carries a QR code for verification. This sample contains no official records.'}
      </p>
    </div>
  )
}
