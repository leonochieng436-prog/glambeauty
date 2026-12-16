CREATE TABLE "LegalDocument" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "version" INTEGER NOT NULL DEFAULT 1,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LegalDocument_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LegalDocument_slug_key" ON "LegalDocument"("slug");
CREATE INDEX "LegalDocument_status_updatedAt_idx" ON "LegalDocument"("status","updatedAt");

CREATE TABLE "LegalDocumentRevision" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "editedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LegalDocumentRevision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LegalDocumentRevision_documentId_createdAt_idx" ON "LegalDocumentRevision"("documentId","createdAt");
ALTER TABLE "LegalDocumentRevision" ADD CONSTRAINT "LegalDocumentRevision_documentId_fkey"
FOREIGN KEY ("documentId") REFERENCES "LegalDocument"("id") ON UPDATE CASCADE ON DELETE CASCADE;

CREATE TABLE "CookieConsent" (
    "id" TEXT NOT NULL,
    "consentIdentifier" TEXT NOT NULL,
    "necessary" BOOLEAN NOT NULL DEFAULT true,
    "analytics" BOOLEAN NOT NULL DEFAULT false,
    "functional" BOOLEAN NOT NULL DEFAULT false,
    "marketing" BOOLEAN NOT NULL DEFAULT false,
    "consentVersion" TEXT NOT NULL DEFAULT '1',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CookieConsent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CookieConsent_consentIdentifier_updatedAt_idx" ON "CookieConsent"("consentIdentifier","updatedAt");
