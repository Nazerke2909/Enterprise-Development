-- Teacher can send a submission back for revision.
ALTER TABLE submission_feedback
    ADD COLUMN returned boolean NOT NULL DEFAULT false;
