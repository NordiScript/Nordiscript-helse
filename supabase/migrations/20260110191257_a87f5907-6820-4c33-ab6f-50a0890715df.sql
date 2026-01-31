-- Insert 5 mock email logs for testing
INSERT INTO public.email_logs (direction, email_type, from_email, from_name, to_email, to_name, subject, body_preview, status, created_at)
VALUES 
  ('incoming', 'support', 'ola.nordmann@example.com', 'Ola Nordmann', 'support@nordiscript.no', 'Nordiscript Support', 'Spørsmål om transkripsjon', 'Hei! Jeg lurer på om det er mulig å transkribere møter med flere deltakere? Hvor mange språk støtter dere?', 'delivered', NOW() - INTERVAL '2 hours'),
  
  ('outgoing', 'ticket_reply', 'support@nordiscript.no', 'Nordiscript Support', 'kari.hansen@firma.no', 'Kari Hansen', 'Re: Fakturaspørsmål', 'Hei Kari! Takk for henvendelsen. Vi har sjekket fakturaen og ser at beløpet stemmer. Vennligst se vedlagt kopi...', 'sent', NOW() - INTERVAL '1 hour'),
  
  ('incoming', 'support', 'per.olsen@bedrift.no', 'Per Olsen', 'support@nordiscript.no', 'Nordiscript Support', 'Integrasjon med journalsystem', 'Vi ønsker å integrere Nordiscript med vårt eksisterende journalsystem. Har dere API-dokumentasjon tilgjengelig?', 'delivered', NOW() - INTERVAL '30 minutes'),
  
  ('outgoing', 'invitation', 'no-reply@nordiscript.no', 'Nordiscript', 'ny.bruker@klinikk.no', 'Dr. Anne Svendsen', 'Invitasjon til Nordiscript', 'Du har blitt invitert til å bli med i Nordiscript av Sunnhetsklinikken AS. Klikk her for å aktivere kontoen din...', 'pending', NOW() - INTERVAL '15 minutes'),
  
  ('outgoing', 'ticket_reply', 'support@nordiscript.no', 'Nordiscript Support', 'lars.berg@sykehus.no', 'Lars Berg', 'Re: Teknisk problem med opptak', 'Hei Lars! Vi har identifisert problemet og det skyldes en inkompatibel nettleserversjon. Prøv å oppdatere til nyeste Chrome...', 'failed', NOW() - INTERVAL '5 minutes');