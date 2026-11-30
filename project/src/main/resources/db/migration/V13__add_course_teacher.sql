ALTER TABLE course
    ADD COLUMN teacher_id uuid REFERENCES app_user (id);

CREATE INDEX course_teacher_id_idx ON course (teacher_id);
