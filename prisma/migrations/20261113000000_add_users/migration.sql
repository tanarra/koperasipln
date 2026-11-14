CREATE TABLE "users" (
"id" SERIAL PRIMARY KEY,
"username" VARCHAR(50) NOT NULL UNIQUE,
"password" TEXT NOT NULL,
"nama" VARCHAR(150) NOT NULL,
"role" VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK ("role" IN ('admin', 'pimpinan')),
"active" BOOLEAN NOT NULL DEFAULT true
);
CREATE TABLE "user_sessions" (
"token" TEXT PRIMARY KEY,
"userId" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
"expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "user_sessions_userId_idx" ON "user_sessions"("userId");
INSERT INTO "users" ("username", "password", "nama", "role") VALUES ('admin', '2a447496fc935a27a4dffdf8509564a0:f42e316592cad094c9e40d0b6422f9b0d760020849ee2a1137c8a5a2e8c52a358049eb1f80432326e64b63aaefc6e795f6e8eaf83780220d19965542413d738b', 'Administrator', 'admin');
