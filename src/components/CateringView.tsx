import { motion } from 'framer-motion';
import { CATERING_TIERS } from '../data/truckData';
import { PillButton } from './PillButton';
import { SteelHeadline } from './SteelHeadline';

interface CateringViewProps {
  ringsPaused: boolean;
  onBackHome: () => void;
  onSelectTier: (tierTitle?: string) => void;
}

/**
 * Section 8.5: Pricing/Catering view on base #efe9df with wall gradients.
 * Three flush equal-width columns split by centered 1px vertical hairlines.
 * Featured tier differs ONLY by its rule. Single semantic h1 via SteelHeadline.
 */
export function CateringView({
  ringsPaused,
  onBackHome,
  onSelectTier,
}: CateringViewProps) {
  return (
    <motion.main
      id="main-content"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen overflow-x-clip bg-[#efe9df] text-[#161514] outline-none"
    >
      {/* Wall lighting gradients (Section 6 & 8.5) */}
      <div aria-hidden="true" className="keylight pointer-events-none fixed inset-0 z-0 opacity-80" />
      <div aria-hidden="true" className="shaft pointer-events-none fixed inset-0 z-0 opacity-70" />
      <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-0" />

      <div className="relative z-10 mx-auto max-w-[1600px] px-5 pb-16 pt-28 md:px-10 md:pt-32 lg:px-16">
        {/* Title row — single semantic h1 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 border-b border-[rgb(22_21_20/0.14)] pb-10 min-[900px]:flex-row min-[900px]:items-end min-[900px]:justify-between"
        >
          <SteelHeadline
            lines={['CATERING']}
            fontSize="clamp(2.85rem, 10vw, 8.2rem)"
          />

          <div className="flex flex-col items-start gap-2 min-[900px]:items-end">
            <p className="m-0 text-[11.5px] font-light tracking-[0.04em] text-[rgb(22_21_20/0.62)]">
              Private nights, studios, weddings, and late-hour buyouts across Los Angeles.
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="text-link-locked focus-link inline-flex min-h-[44px] cursor-pointer items-center bg-transparent text-[11.5px] font-light uppercase tracking-[0.14em] text-[#161514]"
            >
              ← Back to home
            </button>
          </div>
        </motion.div>

        {/* Three flush equal-width columns split by centered 1px vertical hairlines */}
        <div className="grid grid-cols-1 gap-14 pt-12 min-[900px]:grid-cols-3 min-[900px]:gap-[clamp(36px,4.5vw,72px)] min-[900px]:pt-0">
          {CATERING_TIERS.map((tier, idx) => {
            const currency = tier.price.startsWith('$') ? '$' : '';
            const amount = currency ? tier.price.slice(1) : tier.price;

            return (
              <motion.section
                key={tier.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`relative flex flex-col py-4 min-[900px]:py-[clamp(24px,3vw,48px)] ${
                  idx > 0
                    ? "min-[900px]:before:pointer-events-none min-[900px]:before:absolute min-[900px]:before:inset-y-0 min-[900px]:before:-left-[calc(clamp(36px,4.5vw,72px)/2)] min-[900px]:before:w-px min-[900px]:before:bg-[rgb(22_21_20/0.14)] min-[900px]:before:content-['']"
                    : ''
                }`}
              >
                {/* Scene image (max 420px, pure aspect-[400/252] with no fixed height crop) */}
                <div className="mb-8 w-full max-w-[420px] overflow-hidden">
                  <img
                    src={tier.image}
                    width={tier.imageWidth}
                    height={tier.imageHeight}
                    alt={tier.alt}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-[400/252] w-full object-cover"
                    style={{ objectPosition: tier.objectPosition }}
                  />
                </div>

                {/* Tier title */}
                <h2 className="m-0 text-[11px] font-normal uppercase tracking-[0.18em] text-[#161514]">
                  {tier.title}
                </h2>

                {/* Price */}
                <div
                  className="mt-4 font-extralight tracking-[-0.05em] text-[#161514] text-[clamp(3.6rem,18vw,5.6rem)] min-[900px]:text-[clamp(4rem,6.1vw,6.6rem)]"
                  style={{ lineHeight: 0.9 }}
                >
                  {currency && (
                    <span
                      className="mr-[0.08em] font-light"
                      style={{ fontSize: '0.46em', verticalAlign: '0.8em' }}
                    >
                      {currency}
                    </span>
                  )}
                  {amount}
                </div>

                {/* Price note */}
                <div className="mt-3 text-[10.5px] font-light uppercase tracking-[0.16em] text-[rgb(22_21_20/0.62)]">
                  {tier.priceNote}
                </div>

                {/* Short rule — ONLY difference for featured tier: 72px at 90% vs 40px at 45% */}
                <div
                  aria-hidden="true"
                  className="my-6 h-px"
                  style={{
                    width: tier.featured ? '72px' : '40px',
                    backgroundColor: tier.featured
                      ? 'rgb(22 21 20 / 0.9)'
                      : 'rgb(22 21 20 / 0.45)',
                  }}
                />

                {/* Description */}
                <p className="m-0 max-w-[36ch] text-[13.5px] font-light leading-[1.65] text-[rgb(22_21_20/0.75)]">
                  {tier.description}
                </p>

                {/* Five list rows with hairlines, no bullets, no ticks */}
                <ul className="my-8 list-none border-t border-[rgb(22_21_20/0.14)] p-0">
                  {tier.items.map((item) => (
                    <li
                      key={item}
                      className="border-b border-[rgb(22_21_20/0.14)] py-[7px] text-[12.5px] font-light leading-[1.45] text-[rgb(22_21_20/0.85)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                {/* Button pinned to bottom */}
                <div className="mt-auto pt-2">
                  <PillButton
                    label={tier.buttonLabel}
                    size="standard"
                    scale={1.12}
                    icon="arrow-right"
                    paused={ringsPaused}
                    onClick={() => onSelectTier(tier.title)}
                  />
                </div>
              </motion.section>
            );
          })}
        </div>

        {/* Bottom strip */}
        <div className="mt-10 flex flex-col gap-4 border-t border-[rgb(22_21_20/0.14)] pt-8 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between">
          <div>
            <p className="m-0 text-[12.5px] font-light text-[#161514]">
              Planning a custom headcount or after-hours film shoot?
            </p>
            <p className="m-0 mt-1 text-[12px] font-light text-[rgb(22_21_20/0.62)]">
              Tell us the date, street address, and expected arrival window.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTier(undefined)}
            className="text-link-locked focus-link inline-flex min-h-[44px] cursor-pointer items-center bg-transparent text-[13px] font-light tracking-[0.03em] text-[#161514]"
          >
            Contact … →
          </button>
        </div>
      </div>
    </motion.main>
  );
}
