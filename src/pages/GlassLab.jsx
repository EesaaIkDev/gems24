import React, { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Pencil, RotateCcw } from "@/components/icons/IconMap";
import { Field, FieldLabel } from "@ui-sdk/react/field";

import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { GlassInput, GlassInputError } from "@/components/liquid-glass/glass-input";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from "@/components/liquid-glass/glass-dialog";
import {
  GlassAccordion,
  GlassAccordionClose,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionNext,
  GlassAccordionPrevious,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { GlassActionButton } from "@/components/liquid-glass";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { followGlass } from "@/components/liquid-glass/glass-layer";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Gems24 green for accents that take a colour.
const GREEN = "#00a86b";
const GREEN_SWEEP = ["#065f46", "#00a86b", "#34d399", "#d1fae5"];

// One crashed component must not blank the whole playground: each section is isolated.
class SectionBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
          <p className="font-medium">This component crashed.</p>
          <p className="mt-1 font-mono text-xs opacity-80">{String(this.state.error)}</p>
          <button type="button" className="mt-2 text-xs font-semibold underline" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
      <div className="mt-3 rounded-2xl border border-border bg-card/60 p-4 dark:border-white/10">
        <SectionBoundary>{children}</SectionBoundary>
      </div>
    </section>
  );
}

// ---------- Glass Slider ----------
function SliderDemo() {
  const [value, setValue] = useState(40);
  return (
    <div className="w-full">
      <RangeSlider label="Brightness" value={value} onChange={setValue} startIcon="moon" endIcon="sun" color={GREEN} />
    </div>
  );
}

// ---------- Glass Select ----------
const SELECT_OPTIONS = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "same-day", label: "Same day" },
  { value: "pickup", label: "Pickup (closed today)", disabled: true },
];

function SelectDemo() {
  const [value, setValue] = useState(null);
  return <GlassSelect label="Delivery" placeholder="Choose a speed" options={SELECT_OPTIONS} value={value} onValueChange={setValue} />;
}

// ---------- Glass Input ----------
function InputDemo() {
  const [subscribed, setSubscribed] = useState("");
  const [missing, setMissing] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const room = missing || mismatch;
  const slot = useRef(null);
  useLayoutEffect(() => {
    if (slot.current) followGlass(slot.current);
  }, [room]);

  return (
    <form
      className="flex w-full flex-col gap-2 sm:flex-row sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        setSubscribed(String(new FormData(event.currentTarget).get("email")));
      }}
    >
      <div className="relative min-w-0 sm:flex-1">
        <Field name="email" className="relative">
          <FieldLabel className="absolute bottom-full mb-2 px-4 text-sm font-medium text-foreground">Email</FieldLabel>
          <GlassInput
            size="lg"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            clearable={false}
            start={<Mail />}
            onValueChange={() => setSubscribed("")}
            className="w-full"
          />
          <div className="absolute inset-x-0 top-full mt-2">
            <GlassInputError match="valueMissing" onShownChange={setMissing}>
              Enter your email address.
            </GlassInputError>
            <GlassInputError match="typeMismatch" onShownChange={setMismatch}>
              Enter a valid email address.
            </GlassInputError>
          </div>
        </Field>
      </div>
      <div
        ref={slot}
        className={`sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${room ? "sm:translate-y-11" : ""}`}
      >
        <GlassButton type="submit" size="lg" material="tinted" className="w-full bg-[#00a86b] text-white sm:w-auto">
          {subscribed ? "Subscribed" : "Subscribe"}
        </GlassButton>
      </div>
    </form>
  );
}

// ---------- Glass Dialog ----------
function DialogDemo() {
  const [name, setName] = useState("Spring launch");
  return (
    <GlassDialog>
      <GlassDialogTrigger size="lg" icon={<Pencil />} iconPosition="start">
        {name}
      </GlassDialogTrigger>
      <GlassDialogContent>
        <GlassDialogTitle>Rename Board</GlassDialogTitle>
        <GlassDialogDescription>Everyone on the team will see the new name.</GlassDialogDescription>
        <form
          method="dialog"
          className="flex flex-col gap-4"
          onSubmit={(event) => setName(String(new FormData(event.currentTarget).get("name")).trim())}
        >
          <GlassInput
            size="lg"
            name="name"
            aria-label="Board name"
            defaultValue={name}
            required
            autoComplete="off"
            className="w-full"
          />
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose type="submit" className="!bg-[#00a86b] text-white hover:!bg-[#00935e]">
              Save
            </GlassDialogClose>
          </GlassDialogFooter>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  );
}

// ---------- Glass Accordion ----------
const pillars = [
  { value: "shahada", title: "Shahada", text: "The testimony that there is no god but Allah, and that Muhammad is His messenger." },
  { value: "salah", title: "Salah", text: "Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba." },
  { value: "zakat", title: "Zakat", text: "One fortieth of the savings held for a year, given to those in need." },
  { value: "sawm", title: "Sawm", text: "The fast of Ramadan: no food or drink from dawn until sunset, for a month." },
  { value: "hajj", title: "Hajj", text: "The pilgrimage to Mecca, once in a lifetime for those who are able to make it." },
];

function AccordionDemo() {
  return (
    <GlassAccordion className="flex h-[30rem] max-w-xl items-center gap-4 px-2 sm:gap-6">
      {/* The stepper column is hidden on phones: it would squeeze the list below the
          expanded card's max width and push it off-screen horizontally. */}
      <div className="hidden flex-col gap-5 sm:flex">
        <GlassAccordionPrevious aria-label="Previous pillar" />
        <GlassAccordionNext aria-label="Next pillar" />
      </div>
      <GlassAccordionList aria-label="The five pillars of Islam" className="flex-1">
        {pillars.map((pillar) => (
          <GlassAccordionItem key={pillar.value} value={pillar.value}>
            <GlassAccordionTrigger>{pillar.title}</GlassAccordionTrigger>
            <GlassAccordionContent>
              <p>
                <span className="font-medium">{pillar.title}.</span> {pillar.text}
              </p>
            </GlassAccordionContent>
          </GlassAccordionItem>
        ))}
      </GlassAccordionList>
      <GlassAccordionClose aria-label="Close" className="absolute end-4 top-4" />
    </GlassAccordion>
  );
}

// ---------- Animated publishing button ----------
function ActionButtonDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center gap-6">
      <GlassActionButton
        resetKey={run}
        size="lg"
        material="tinted"
        className="bg-[#00a86b] text-white"
        pendingLabel="Deploying"
        successLabel="Deployed"
        onAction={() => wait(1400)}
        sweep={{ from: "center", colors: GREEN_SWEEP }}
      >
        Deploy to production
      </GlassActionButton>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="size-3.5" />
        Start over
      </button>
    </div>
  );
}

// ---------- Page ----------
// Private component playground for the Liquid Glass kit. Not linked from the app.
export default function GlassLab() {
  return (
    <div className="h-full overflow-y-auto bg-background px-4 pb-16 pt-[calc(var(--safe-top)+1rem)]">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <h1 className="mt-3 text-2xl font-bold">Liquid Glass lab</h1>
      <p className="mt-1 text-sm text-muted-foreground">Phase 1 kit showcase — each component tested in isolation.</p>

      <Section title="Glass Slider">
        <SliderDemo />
      </Section>

      <Section title="Glass Select">
        <SelectDemo />
      </Section>

      <Section title="Glass Input">
        <InputDemo />
      </Section>

      <Section title="Glass Dialog">
        <div className="flex min-h-56 items-center justify-center">
          <DialogDemo />
        </div>
      </Section>

      <Section title="Glass Accordion">
        <AccordionDemo />
      </Section>

      <Section title="Animated publishing button">
        <ActionButtonDemo />
      </Section>
    </div>
  );
}
