import { useState } from "react";
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";

import "./InquiryForm.css";

import Container from "../../components/ui/Container";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import SectionHeading from "../../components/ui/SectionHeading";
import { submitPublicQuery } from "../../services/queriesService";
import { notifyError, notifySuccess } from "../../utils/notify";
import { isValidEmail } from "../../utils/validation";

import { inquiryForm } from "./contactData";

const InquiryForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* Rupees first — the business is based in India — with dollars a tap away
     for everyone else. */
  const [currencyId, setCurrencyId] = useState(
    inquiryForm.budget.currencies[0].id,
  );

  const currency =
    inquiryForm.budget.currencies.find((item) => item.id === currencyId) ??
    inquiryForm.budget.currencies[0];

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("Full Name") || "").trim();
    const email = String(formData.get("Business Email") || "").trim();
    const service = String(formData.get("Service Required") || "").trim();
    const description = String(
      formData.get("Project Description") || "",
    ).trim();

    if (name.length < 2) {
      notifyError("Full Name Required", "Please enter your full name.");
      return;
    }

    if (!isValidEmail(email)) {
      notifyError(
        "Valid Email Required",
        "Please enter a valid business email.",
      );
      return;
    }

    if (!service) {
      notifyError(
        "Service Required",
        "Please select a service for your inquiry.",
      );
      return;
    }

    if (description.length < 10) {
      notifyError(
        "More Details Needed",
        "Please enter a project description of at least 10 characters.",
      );
      return;
    }

    const optionalLines = [
      ["Company", formData.get("Company Name")],
      ["Phone", formData.get("Phone Number")],
      ["Country", formData.get("Country")],
      ["Industry", formData.get("Industry")],
      [
        "Estimated Budget",
        formData.get("Estimated Project Budget")
          ? `${formData.get("Estimated Project Budget")} (${formData.get("Budget Currency") || currency.id})`
          : "",
      ],
      ["Preferred Meeting Date", formData.get("Preferred Meeting Date")],
      ["Project Timeline", formData.get("Project Timeline")],
      ["Preferred Contact Method", formData.get("Preferred Contact Method")],
    ]
      .map(([label, val]) => [label, String(val || "").trim()])
      .filter(([, val]) => val !== "")
      .map(([label, val]) => `${label}: ${val}`);

    const composedMessage =
      optionalLines.length > 0
        ? `${description}\n\n---\n${optionalLines.join("\n")}`
        : description;

    setIsSubmitting(true);

    try {
      await submitPublicQuery({
        name,
        email,
        subject: service,
        message: composedMessage,
      });

      form.reset();

      notifySuccess(
        "Inquiry Sent Successfully",
        "Our team will review it and reply within 2 business hours.",
      );
    } catch (error) {
      notifyError(
        "Inquiry Not Sent",
        error?.message ||
          "Something went wrong. Please try again, or email us directly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* `contact-form` is the single destination every conversion CTA on the site
     points at. The global `section { scroll-margin-top }` in globals.css clears
     the sticky header when it is jumped to. */
  return (
    <section className="inquiry" id="contact-form">
      <Container>
        <SectionHeading
          badge={inquiryForm.badge}
          title={inquiryForm.title}
          description={inquiryForm.description}
        />

        <div className="inquiry__layout">
          {/* ------------------------ Form ------------------------ */}
          <form className="inquiry__form" onSubmit={handleSubmit} noValidate>
            <div className="inquiry__grid">
              <Input
                label="Full Name *"
                id="fullName"
                name="Full Name"
                type="text"
                placeholder="Your name"
                autoComplete="name"
                required
              />

              <Input
                label="Company Name"
                id="company"
                name="Company Name"
                type="text"
                placeholder="e.g. Acme Innovations"
                autoComplete="organization"
              />

              <Input
                label="Business Email *"
                id="email"
                name="Business Email"
                type="email"
                placeholder="alex@company.com"
                autoComplete="email"
                required
              />

              <Input
                label="Phone Number"
                id="phone"
                name="Phone Number"
                type="tel"
                placeholder="+91 00000 00000"
                autoComplete="tel"
              />

              <Select
                label="Country"
                id="country"
                name="Country"
                placeholder="Select your country"
                options={inquiryForm.countries}
              />

              <Select
                label="Industry"
                id="industry"
                name="Industry"
                placeholder="Select your industry"
                options={inquiryForm.industries}
              />

              <Select
                label="Service Required *"
                id="service"
                name="Service Required"
                placeholder="Select a service"
                options={inquiryForm.services}
                required
              />

              {/* The label carries its own currency switch, so the sender
                  picks the scale before the amounts rather than mentally
                  converting ours. Keyed on the currency: swapping it replaces
                  every option, and a stale selection from the other scale
                  would otherwise sit in the field. */}
              <div className="inquiry__budget">
                <div className="inquiry__budget-head">
                  <span className="inquiry__budget-label" id="budget-label">
                    Estimated Project Budget
                  </span>

                  <div
                    className="inquiry__currency"
                    role="group"
                    aria-label="Budget currency"
                  >
                    {inquiryForm.budget.currencies.map((option) => (
                      <button
                        type="button"
                        className="inquiry__currency-option"
                        key={option.id}
                        aria-pressed={option.id === currency.id}
                        onClick={() => setCurrencyId(option.id)}
                      >
                        {option.symbol} {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Select
                  key={currency.id}
                  id="budget"
                  name="Estimated Project Budget"
                  placeholder="Select budget range"
                  options={currency.ranges}
                  aria-labelledby="budget-label"
                />
              </div>

              <input
                type="hidden"
                name="Budget Currency"
                value={currency.id}
              />

              <Input
                label="Preferred Meeting Date"
                id="meetingDate"
                name="Preferred Meeting Date"
                type="date"
              />

              <Select
                label="Project Timeline"
                id="timeline"
                name="Project Timeline"
                placeholder="Select a timeline"
                options={inquiryForm.timelines}
              />
            </div>

            {/* Preferred contact method — radios styled as a segmented control,
                so keyboard and screen readers get real form semantics. */}
            <fieldset className="inquiry__methods">
              <legend className="inquiry__methods-legend">
                Preferred Contact Method
              </legend>

              <div className="inquiry__methods-options">
                {inquiryForm.contactMethods.map((method, index) => {
                  const Icon = method.icon;

                  return (
                    <label className="method" key={method.id}>
                      {/* Uncontrolled on purpose: the checked radio drives the
                          highlight through CSS :has(), so what's submitted and
                          what looks selected can never disagree. form.reset()
                          restores this default. */}
                      <input
                        type="radio"
                        name="Preferred Contact Method"
                        value={method.label}
                        defaultChecked={index === 0}
                      />

                      <Icon size={16} strokeWidth={2} aria-hidden="true" />

                      <span>{method.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Textarea
              label="Project Description *"
              id="description"
              name="Project Description"
              rows={6}
              placeholder={inquiryForm.descriptionPlaceholder}
              required
            />

            <button
              type="submit"
              className="inquiry__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : inquiryForm.submitLabel}

              {!isSubmitting && (
                <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </form>

          {/* ------------------------ Sidebar ------------------------ */}
          <aside className="inquiry__aside">
            <div className="inquiry__next">
              <h3 className="inquiry__next-title">
                <ShieldCheck size={20} strokeWidth={2} aria-hidden="true" />
                {inquiryForm.nextSteps.title}
              </h3>

              <ul className="inquiry__next-list">
                {inquiryForm.nextSteps.items.map((item) => (
                  <li key={item}>
                    <span className="inquiry__next-check">
                      <Check size={13} strokeWidth={3} aria-hidden="true" />
                    </span>

                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="inquiry__privacy">
              <h3 className="inquiry__privacy-title">
                {inquiryForm.privacy.title}
              </h3>

              <p className="inquiry__privacy-text">
                {inquiryForm.privacy.description}
              </p>

              <span className="inquiry__privacy-note">
                <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
                {inquiryForm.privacy.note}
              </span>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
};

export default InquiryForm;
