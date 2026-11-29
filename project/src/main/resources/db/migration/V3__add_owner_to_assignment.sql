ALTER TABLE assignment
    ADD COLUMN created_by uuid REFERENCES app_user (id);

CREATE INDEX assignment_created_by_idx ON assignment (created_by);