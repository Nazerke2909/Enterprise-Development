ALTER TABLE assignment
    ADD COLUMN max_points integer;

ALTER TABLE assignment
    ADD CONSTRAINT assignment_max_points_positive
        CHECK (max_points IS NULL OR max_points > 0);
