-- Сотрудники (засеяно вручную через SQL editor)
create table employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- Встречи
create table meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  participant_ids uuid[] not null,
  created_at timestamptz default now(),
  check (end_at > start_at)
);

-- Индекс для быстрых запросов по диапазону дат
create index meetings_start_at_idx on meetings(start_at);
create index meetings_participants_idx on meetings using gin(participant_ids);

insert into employees (name) values
  ('Анна Смирнова'), ('Дмитрий Волков'), ('Мария Козлова'),
  ('Александр Новиков'), ('Екатерина Соколова'), ('Илья Морозов'),
  ('Ольга Лебедева'), ('Павел Кузнецов'), ('Юлия Попова'),
  ('Роман Орлов'), ('Наталья Белова'), ('Артём Григорьев');
