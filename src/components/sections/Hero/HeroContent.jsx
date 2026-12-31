import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

import Badge from "../../ui/Badge";
import Button from "../../ui/Button";
import heroData from "./heroData";

/* Keep hero LCP copy immediately visible at opacity: 1 in prerendered HTML
   with zero JS or opacity-0 entrance blocking first paint. */
const HeroContent = () => {
  return (
    <div className="hero__content">
      <div>
        <Badge>{heroData.badge}</Badge>
      </div>

      <h1 className="hero__title">
        {heroData.title.lead}{" "}
        <span className="hero__title-accent">{heroData.title.highlight}</span>
      </h1>

      <p className="hero__description">{heroData.description}</p>

      <div className="hero__actions">
        <Button
          as={Link}
          to={heroData.primaryButton.to}
          size="lg"
          endIcon={<ArrowRight size={18} />}
        >
          {heroData.primaryButton.text}
        </Button>

        <Button
          as={Link}
          to={heroData.secondaryButton.to}
          variant="outline"
          size="lg"
        >
          {heroData.secondaryButton.text}
        </Button>
      </div>

      <ul className="hero__trust">
        {heroData.trust.map((item) => (
          <li key={item} className="hero__trust-item">
            <Check size={15} strokeWidth={3} />

            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HeroContent;
