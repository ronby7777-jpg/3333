CREATE TABLE IF NOT EXISTS accents (
  id TEXT PRIMARY KEY, label TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS learners (
  id TEXT PRIMARY KEY,
  accent TEXT REFERENCES accents(id) NOT NULL,
  listening TEXT NOT NULL CHECK (listening IN ('new','some','confident')),
  speaking TEXT NOT NULL CHECK (speaking IN ('new','some','confident')),
  minutes INTEGER NOT NULL CHECK (minutes IN (3,5,10))
);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
  minutes INTEGER NOT NULL, scenario TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS phrases (
  id TEXT PRIMARY KEY, lesson TEXT NOT NULL REFERENCES lessons(id),
  meaning TEXT NOT NULL, note TEXT NOT NULL, prompt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS variants (
  phrase TEXT NOT NULL REFERENCES phrases(id),
  accent TEXT NOT NULL REFERENCES accents(id),
  text TEXT NOT NULL, roman TEXT NOT NULL, audio TEXT, source TEXT NOT NULL,
  PRIMARY KEY (phrase, accent)
);
CREATE TABLE IF NOT EXISTS attempts (
  learner TEXT NOT NULL REFERENCES learners(id), id TEXT NOT NULL,
  phrase TEXT NOT NULL, accent TEXT NOT NULL,
  listening INTEGER CHECK (listening IN (0,1)),
  speaking INTEGER CHECK (speaking IN (0,1)),
  day TEXT NOT NULL,
  PRIMARY KEY (learner,id),
  FOREIGN KEY (phrase,accent) REFERENCES variants(phrase,accent),
  CHECK (listening IS NOT NULL OR speaking IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS reviews (
  learner TEXT NOT NULL REFERENCES learners(id),
  phrase TEXT NOT NULL, accent TEXT NOT NULL,
  track TEXT NOT NULL CHECK (track IN ('listening','speaking')),
  box INTEGER NOT NULL, due TEXT NOT NULL,
  PRIMARY KEY (learner,phrase,accent,track),
  FOREIGN KEY (phrase,accent) REFERENCES variants(phrase,accent)
);
