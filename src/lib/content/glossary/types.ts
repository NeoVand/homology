export interface GlossaryEntry {
	/** unique kebab-case key, e.g. "homeomorphism" */
	key: string;
	/** display name, e.g. "Homeomorphism" */
	term: string;
	/**
	 * One to three plain sentences. May contain \( … \) math, *emphasis* and **strong**.
	 * Write it for a reader who has only read up to the chapter where it is introduced.
	 */
	def: string;
	/** chapter id where the term is introduced, e.g. "topology/spaces" */
	chapter: string;
	/** optional id of the element (usually a Definition callout) in that chapter */
	anchor?: string;
	/** related glossary keys */
	see?: string[];
}

/** The Persian text of an entry (files in ./fa/, keyed by the entry's key). */
export interface GlossaryText {
	/** the Persian term */
	term: string;
	/** the definition in Persian; same markup as the English `def` */
	def: string;
	/** the English term to show beside it, when it should differ from the English entry's `term` */
	en?: string;
}
