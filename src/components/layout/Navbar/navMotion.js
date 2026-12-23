/* Shared between NavLinks and MobileMenu. Kept out of the component files so
   Fast Refresh still treats those as component-only modules. */

/* Applied to every nav item. Only the mobile drawer's <motion.ul> declares the
   matching variant names, so desktop items render statically. */
export const NAV_ITEM_VARIANTS = {
  hidden: { opacity: 0, x: 22 },
  visible: { opacity: 1, x: 0 },
};

export const NAV_LIST_VARIANTS = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.14 },
  },
};

export const NAV_INDICATOR_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
};
