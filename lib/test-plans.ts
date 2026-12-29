import type { TeamRole } from '@/components/auth/team-accounts'

export type TestTask = { id: string; title: string; steps: string[]; expect: string; href: string; open: string }
export type TestPlan = { slug: string; role: TeamRole; label: string; sampleName: string; job: string; tasks: TestTask[] }

const view = (role: TeamRole, name: string) => `/?as=${role}&view=${encodeURIComponent(name)}`

/** Everyone starts with these two, with their own role in the wording. */
const entry = (roleOption: string, lands: string): TestTask[] => [
  {
    id: 'account',
    title: 'Create your account',
    steps: ['Fill in your details. Any invitation code works for now.', `Choose “${roleOption}” as your role.`, 'Make up a password just for this test, then press “Create my account”.'],
    expect: 'You land on the sign-in page with your email filled in and a message that your account is ready.',
    href: '/request-access',
    open: 'Open Request access',
  },
  {
    id: 'sign-in',
    title: 'Sign in',
    steps: ['Enter your email and the test password.', 'Press “Sign in”.'],
    expect: `You land on ${lands}.`,
    href: '/sign-in',
    open: 'Open Sign in',
  },
]

export const testPlans: TestPlan[] = [
  {
    slug: 'founder', role: 'founder_admin', label: 'Founder / Admin', sampleName: 'Wambui Njoroge',
    job: 'You see the whole business: every client, private engagements, the team, growth and finance.',
    tasks: [
      ...entry('Founder', 'the Workspace overview, with a Founder / Admin group in the menu'),
      { id: 'add-client', title: 'Add a client and open their profile', steps: ['Press “Add client”, use a made-up name, and save.', 'Find the new client at the bottom of the directory and click the name.'], expect: 'The new client’s profile opens with the details you typed.', href: view('founder_admin', 'Clients'), open: 'Open Clients' },
      { id: 'private', title: 'Check private engagements', steps: ['Find The Signature Transformation for Nyambura Muthoni and click the row.', 'Pick a phase, press “Complete” and add a short note.'], expect: 'You can see private projects in full, and the progress goes up after you complete a phase.', href: view('founder_admin', 'Projects'), open: 'Open Projects' },
      { id: 'lookbook', title: 'Publish a lookbook', steps: ['Choose Nyambura Muthoni, then open “Looks” to see her saved outfits.', 'Open “Lookbook”, tick two looks and publish.', 'Open Documents from the menu.'], expect: 'The new lookbook is at the top of Documents.', href: `/?as=founder_admin&client=nyambura&view=${encodeURIComponent('Wardrobe audit')}`, open: 'Open Wardrobe audit' },
      { id: 'invite', title: 'Invite a teammate', steps: ['Press “Invite teammate” and use a made-up name and email.'], expect: 'A card marked “Invited” appears with the team. No email is sent.', href: view('founder_admin', 'Team'), open: 'Open Team' },
      { id: 'reports', title: 'Read the team report', steps: ['Look through the numbers and charts.', 'Press “Export report”.'], expect: 'A spreadsheet file downloads. Tell us which numbers you would want here that are missing.', href: view('founder_admin', 'Team reports'), open: 'Open Team reports' },
      { id: 'finance', title: 'Review growth and finance', steps: ['Check revenue by month and by service.', 'Open Growth from the menu and check clients by service.'], expect: 'The figures are easy to follow and in KES.', href: view('founder_admin', 'Finance'), open: 'Open Finance' },
    ],
  },
  {
    slug: 'operations', role: 'operations', label: 'Administration & Operations', sampleName: 'Kevin Mutua',
    job: 'You keep things moving: bookings, payments, intake forms and follow-ups.',
    tasks: [
      ...entry('Administration & Operations', 'the Workspace overview, with Finance in the menu but no Team or Growth'),
      { id: 'opportunity', title: 'Log an enquiry and move it forward', steps: ['Press “New opportunity”, use a made-up name and a value in KES.', 'Press the arrow on the new card to move it to the next stage.'], expect: 'The card moves one column to the right and the pipeline value includes it.', href: view('operations', 'Pipeline'), open: 'Open Pipeline' },
      { id: 'send-form', title: 'Send an intake form', steps: ['Press “Send intake form”, choose Style Assessment Diagnostic and send it.', 'Go back to the workspace and open Form responses.'], expect: 'The form is listed as “Sent” for Kato Ochieng. Nothing really goes to the client.', href: '/clients/kato?as=operations', open: 'Open Kato’s profile' },
      { id: 'match-form', title: 'Match a form to a client', steps: ['Open the “Unmatched” tab and find Nia Wanjiku.', 'Press “Link to client”, choose any client and confirm.'], expect: 'It leaves the Unmatched tab. A note says consent was not given, so no answers were copied to the profile.', href: view('operations', 'Form responses'), open: 'Open Form responses' },
      { id: 'follow-up', title: 'Add and finish a follow-up', steps: ['Press “Add follow-up”, fill it in and save.', 'Click your follow-up to tick it off, then refresh the page.'], expect: 'It is still there and still ticked after the refresh.', href: view('operations', 'Follow-ups'), open: 'Open Follow-ups' },
      { id: 'booking', title: 'Confirm a booking and payment', steps: ['Press “New project”, choose a client and Style Discovery Experience, then create it.', 'Click the new project and complete “Booking and payment” with a note.'], expect: 'The phase shows as Done with your workspace name and the time.', href: view('operations', 'Projects'), open: 'Open Projects' },
      { id: 'privacy', title: 'Check that private work stays private', steps: ['Look for rows named “Private engagement” and try to open one.'], expect: 'You see no client name or value, and the row does not open.', href: view('operations', 'Projects'), open: 'Open Projects' },
      { id: 'finance', title: 'Check payments', steps: ['Review collected revenue by month and by service.', 'Press “Export finance report”.'], expect: 'A spreadsheet file downloads. Tell us what you need here for daily work.', href: view('operations', 'Finance'), open: 'Open Finance' },
    ],
  },
  {
    slug: 'stylist', role: 'stylist', label: 'Stylist', sampleName: 'Akinyi Odhiambo',
    job: 'You look after your own clients: consultations, wardrobe audits, looks and aftercare.',
    tasks: [
      ...entry('Stylist', 'the Workspace overview, showing three clients'),
      { id: 'own-clients', title: 'Check that you see your own clients', steps: ['Count the clients: Baraka Mwangi, Imani Njeri and Tendai Kariuki.', 'Tick “Show all clients”, then untick it.'], expect: 'Three clients at first, and seven when you show everyone.', href: view('stylist', 'Clients'), open: 'Open Clients' },
      { id: 'review-form', title: 'Review a client’s intake answers', steps: ['Press “Review answers”.', 'Accept two answers and keep the current one for the third.', 'Open the “Client profile” tab.'], expect: 'The two answers you accepted are now in the profile.', href: '/clients/tendai?as=stylist', open: 'Open Tendai’s profile' },
      { id: 'audit', title: 'Audit a wardrobe', steps: ['Choose Baraka Mwangi and add two garments. Photos are optional: use your own clothes, not a real client’s.', 'Open “Gap list” and add one missing piece with a budget.'], expect: 'Both garments and the gap are saved, and are still there after a refresh.', href: `/?as=stylist&client=baraka&view=${encodeURIComponent('Wardrobe audit')}`, open: 'Open Wardrobe audit' },
      { id: 'looks', title: 'Build a look and publish a lookbook', steps: ['Do the wardrobe task first, then open “Looks” and save a look using Baraka’s garments.', 'Open “Lookbook”, tick the look and publish.', 'Open Documents from the menu.'], expect: 'The lookbook is at the top of Documents.', href: `/?as=stylist&client=baraka&view=${encodeURIComponent('Wardrobe audit')}`, open: 'Open Wardrobe audit' },
      { id: 'communication', title: 'Log a conversation', steps: ['Open the “Communications” tab.', 'Log a WhatsApp message with a next step and a follow-up date.', 'Go back to the workspace and open Clients, then Follow-ups.'], expect: '“Last touch” for Imani shows the date you logged, and your next step is in Follow-ups.', href: '/clients/imani?as=stylist', open: 'Open Imani’s profile' },
      { id: 'recap', title: 'Share a client recap', steps: ['Open the “Timeline” tab and add a milestone.', 'Press “Prepare recap”, then “Approve recap”, then “Copy private link”.', 'Paste the link into a new browser tab.'], expect: 'A simple recap page opens, written for the client.', href: '/clients/baraka?as=stylist', open: 'Open Baraka’s profile' },
      { id: 'projects', title: 'Check your projects', steps: ['Open Your Presence, Elevated for Baraka Mwangi and complete one phase.'], expect: 'You only see your own projects, and the progress goes up.', href: view('stylist', 'Projects'), open: 'Open Projects' },
    ],
  },
  {
    slug: 'legal', role: 'legal', label: 'Legal', sampleName: 'Daniel Omondi',
    job: 'You look after agreements, consent records and the activity log. You do not see client profiles.',
    tasks: [
      ...entry('Legal', 'Documents, with only Documents and Activity log in the menu'),
      { id: 'review', title: 'Review an agreement and a consent record', steps: ['Press “Mark reviewed” on both records.', 'Refresh the page.'], expect: 'Both still show as reviewed, with a name and today’s date.', href: view('legal', 'Documents'), open: 'Open Documents' },
      { id: 'undo', title: 'Undo a review', steps: ['Press “Reviewed” on one record.'], expect: 'It goes back to “Mark reviewed” and the “To review” number goes up.', href: view('legal', 'Documents'), open: 'Open Documents' },
      { id: 'log', title: 'Search the activity log', steps: ['Choose one team member in the filter.', 'Press “Export log”.'], expect: 'The list shows only that person, and the downloaded file matches it.', href: view('legal', 'Activity log'), open: 'Open Activity log' },
      { id: 'blocked', title: 'Check that client profiles are closed to you', steps: ['Open this link to a client profile.'], expect: 'You see “Client details are not available” and no client information.', href: '/clients/nyambura?as=legal', open: 'Try a client profile' },
      { id: 'wording', title: 'Read the privacy wording', steps: ['Read the confidentiality statement at the bottom of Request access and the privacy line on Sign in.'], expect: 'The wording is right for the Kenya Data Protection Act. Write any change you want in the note.', href: '/request-access', open: 'Open Request access' },
    ],
  },
  {
    slug: 'tech', role: 'tech', label: 'Tech', sampleName: 'Samuel Kiprop',
    job: 'You look after user roles and how form answers fill the workspace.',
    tasks: [
      ...entry('Tech', 'Settings, which is the only page in your menu'),
      { id: 'roles', title: 'Check who can see what', steps: ['Read the Users & roles table.'], expect: 'Each role has the right pages. Write any page that should be added or removed in the note.', href: view('tech', 'Settings'), open: 'Open Settings' },
      { id: 'mapping', title: 'Change a form field mapping', steps: ['Change “Style goals” to another workspace field, then refresh.', 'Set it to “Not mapped”, then press “Reset to default”.'], expect: 'Your change survives the refresh, the status follows it, and the reset brings back “Style profile”.', href: view('tech', 'Settings'), open: 'Open Settings' },
      { id: 'blocked', title: 'Try to get past your access', steps: ['Open this link, which asks for Finance.', 'Press Ctrl+K (⌘K on a Mac) and search for a client.'], expect: 'You stay on Settings and the search finds no clients.', href: view('tech', 'Finance'), open: 'Try Finance' },
      { id: 'phone', title: 'Test on a phone', steps: ['Open your test link on a phone.', 'Go through Request access, Sign in and Settings.'], expect: 'Nothing is cut off or overlapping, and every button is easy to press.', href: '/request-access', open: 'Open Request access' },
      { id: 'form-errors', title: 'Try to break the forms', steps: ['Press “Create my account” with an empty form.', 'Try a wrong email, a short password and two passwords that do not match.'], expect: 'Each mistake gets a clear message, and the page jumps to the first one.', href: '/request-access', open: 'Open Request access' },
    ],
  },
]

export const testPlanForRole = (role: TeamRole) => testPlans.find((plan) => plan.role === role) ?? testPlans[0]
