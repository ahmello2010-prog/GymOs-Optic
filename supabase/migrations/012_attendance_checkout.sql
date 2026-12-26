-- Optional attendance session check-out timestamp for early check-out and 2-hour auto-expiry tracking.
-- Run after 003_operational_data.sql.

alter table public.gym_attendance
    add column if not exists checked_out_at timestamptz;

create index if not exists attendance_gym_active_idx
    on public.gym_attendance(gym_id, branch_id, checked_in_at desc)
    where checked_out_at is null;
