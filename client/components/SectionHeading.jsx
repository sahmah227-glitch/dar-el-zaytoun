export function SectionHeading({ eyebrow, title, description, align = "start", tone = "dark", }) {
    const isLight = tone === "light";
    return (<div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow ? (<p className={`text-sm font-semibold ${isLight ? "text-gold" : "text-brass"}`}>{eyebrow}</p>) : null}
      <h2 className={`mt-2 text-3xl leading-snug sm:text-4xl ${isLight ? "text-espresso" : "text-espresso"}`}>
        {title}
      </h2>
      {description ? (<p className={`mt-4 text-base leading-relaxed ${isLight ? "text-espresso/70" : "text-espresso/65"}`}>
          {description}
        </p>) : null}
      <span className={`mt-6 block h-px w-24 ${align === "center" ? "mx-auto" : ""} ${isLight ? "bg-gold/50" : "bg-brass/40"}`}/>
    </div>);
}
