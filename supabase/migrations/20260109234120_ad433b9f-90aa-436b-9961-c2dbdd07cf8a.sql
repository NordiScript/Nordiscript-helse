-- Insert dummy tickets for testing
INSERT INTO public.support_tickets (sender_email, sender_name, subject, status, priority, category, organization_id) VALUES
('ole.hansen@example.no', 'Ole Hansen', 'Kan ikke logge inn - får feilmelding', 'open', 'high', 'Teknisk', '53e262d8-9de2-4a82-ab65-885003600c23'),
('maria.berg@example.no', 'Maria Berg', 'Ønsker å oppgradere til Pro-abonnement', 'in_progress', 'normal', 'Salg', 'eaefaedf-7a90-4e6f-b5bc-3f0b52007cc3'),
('kari.johansen@example.no', 'Kari Johansen', 'Feil i transkripsjon - medisinsk terminologi', 'open', 'urgent', 'Produkt', '53e262d8-9de2-4a82-ab65-885003600c23'),
('anders.nilsen@example.no', 'Anders Nilsen', 'Spørsmål om GDPR og datalagring', 'waiting_for_customer', 'normal', 'Juridisk', NULL);

-- Add messages to the tickets
INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_email, sender_name, message)
SELECT id, 'customer', 'ole.hansen@example.no', 'Ole Hansen', 
'Hei,

Jeg har forsøkt å logge inn flere ganger i dag, men får hele tiden feilmeldingen "Invalid credentials". Jeg er sikker på at passordet er riktig.

Kan dere hjelpe meg?

Mvh Ole Hansen'
FROM support_tickets WHERE sender_email = 'ole.hansen@example.no';

INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_email, sender_name, message)
SELECT id, 'customer', 'maria.berg@example.no', 'Maria Berg',
'Hei,

Vi er veldig fornøyde med tjenesten og ønsker nå å oppgradere fra Basic til Pro-abonnementet. 

Kan dere sende meg informasjon om hvordan vi går frem, og hva som er forskjellen i pris?

Beste hilsen,
Maria Berg
Daglig leder'
FROM support_tickets WHERE sender_email = 'maria.berg@example.no';

INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_email, sender_name, message)
SELECT id, 'customer', 'kari.johansen@example.no', 'Kari Johansen',
'Hei,

Jeg opplever at transkripsjonen ikke gjenkjenner vanlige medisinske termer som "acetylsalisylsyre" og "paracetamol". Dette blir transkribert feil og jeg må rette opp manuelt hver gang.

Er det mulig å forbedre gjenkjenningen av medisinsk terminologi?

Mvh Kari Johansen
Fastlege'
FROM support_tickets WHERE sender_email = 'kari.johansen@example.no';

INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_email, sender_name, message)
SELECT id, 'customer', 'anders.nilsen@example.no', 'Anders Nilsen',
'Hei,

Jeg har noen spørsmål angående GDPR og hvordan dere håndterer pasientdata:

1. Hvor lenge lagres lydopptak?
2. Hvor er dataene lagret geografisk?
3. Har dere databehandleravtale?

Mvh Anders Nilsen'
FROM support_tickets WHERE sender_email = 'anders.nilsen@example.no';

-- Add a support reply to the upgrade ticket
INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_id, message)
SELECT id, 'support', NULL,
'Hei Maria,

Takk for din henvendelse! Det er flott å høre at dere er fornøyde med tjenesten.

Pro-abonnementet koster 599 kr/mnd og inkluderer:
- Ubegrenset antall transkripsjoner
- Prioritert support
- Avanserte rapporter

Jeg sender deg en e-post med mer detaljer og en link for oppgradering.

Med vennlig hilsen,
Support Team'
FROM support_tickets WHERE sender_email = 'maria.berg@example.no';

-- Add an internal note to the login ticket
INSERT INTO public.ticket_messages (ticket_id, sender_type, sender_id, message, is_internal_note)
SELECT id, 'support', NULL,
'Sjekket auth logs - ser ut som brukeren har skrevet feil e-postadresse. Sendte reset-passord link.', true
FROM support_tickets WHERE sender_email = 'ole.hansen@example.no';