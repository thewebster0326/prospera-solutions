// Every service on the site. The pages, the menu, the home page and the "Where are you now?" picker all read from here.
export const SERVICES = [
  {
    slug: 'long-term-insurance', name: 'Long-term insurance', pose: 'longterm', part: 'pillar',
    short: 'Life, disability, illness, income and funeral cover',
    title: 'Life, disability, income and funeral cover in KwaZulu-Natal',
    home: 'The pillar. It keeps everything else standing when health, income or life changes.',
    lead: 'If your health, income or life changes, the people who rely on you still need a plan that holds. This is the cover that provides it.',
    groups: [{ items: [
      ['Life Cover', 'A payout for the people who depend on you if you pass away.', 'It can settle a home loan, replace your income or pay for school and studies. How much you need depends on what you owe and who relies on you.'],
      ['Disability Cover', 'Support if illness or injury stops you from working.', 'Policies differ on what counts as a disability and how they pay, so the definitions matter as much as the amount.'],
      ['Severe Illness Cover', 'Money to lean on after a serious diagnosis.', 'It can help with the costs that treatment brings along, such as travel, time off work or changes at home. Each policy lists the conditions it covers.'],
      ['Income Protection', "A replacement income while you can't earn your own.", 'It pays a regular amount instead of a single lump sum. That makes it worth a close look if you work for yourself or have little sick leave.'],
      ['Funeral Cover', 'Funeral costs taken care of for you and your family.', 'One policy can often include a partner, children, parents and extended family. Ask about waiting periods before you sign.']
    ] }],
    faqs: [
      ['How much life cover do I need?', "Start with what you owe, what your family spends each month and for how long they'd need support. Then take off any savings and cover you already have. An adviser can work through the numbers with you."],
      ["Isn't the cover from my employer enough?", 'It may be, but it often ends when you leave the job. Bring your benefit statement along so any gaps can be spotted.'],
      ['Do I have to share my medical history?', "For most cover, yes. Answer fully and honestly, because leaving something out can lead to a claim being declined."]
    ]
  },
  {
    slug: 'investments-and-retirement', name: 'Investments and retirement', pose: 'invest', part: 'bars',
    short: 'Annuities, preservation, transfers and wealth planning',
    title: 'Investments and retirement planning in KwaZulu-Natal',
    home: 'The bars. Steady steps upward, planned around the life you want later.',
    lead: "Decide what you want later, then build towards it in steps you can keep up. We'll help you choose where those steps go.",
    groups: [{ items: [
      ['Retirement Annuities', 'Save for retirement in your own name, whoever you work for.', "It stays with you when you change jobs, and contributions can lower your taxable income within the limits SARS sets. Most of the money is meant to stay invested until you retire."],
      ['Preservation Funds', 'Keep your retirement savings invested when you change jobs.', 'Moving your savings across instead of cashing them in keeps them working for your retirement.'],
      ['Pension and Retirement Fund Transfers', 'Move existing funds with guidance at each step.', 'Fees, investment choice and access rules differ from fund to fund, so compare them before you move anything.'],
      ['Endowment Investments', 'Medium to long-term saving towards a set goal.', 'These usually run for at least five years, with limits on taking money out early. They suit goals you can put a date to.'],
      ['Wealth Creation and Investment Planning', 'One plan that ties your goals and investments together.', 'It looks at everything you have, how much risk you are comfortable with and when you need the money.']
    ] }],
    faqs: [
      ['When should I start saving for retirement?', 'As early as you can, even with a small amount. The longer money is invested, the more time growth has to build on itself.'],
      ['What should I do with my pension when I change jobs?', 'You can usually keep it invested, move it or take some of it in cash. Each choice affects your tax and your retirement, so get advice before you fill in the forms.'],
      ['Are returns guaranteed?', 'With most investments, no. Values go up and down, and past performance doesn\'t tell you what will happen next.']
    ]
  },
  {
    slug: 'short-term-insurance', name: 'Short-term insurance', pose: 'shortterm', part: 'sweep',
    short: 'Cars, homes, belongings and business cover',
    title: 'Car, home and business insurance in KwaZulu-Natal',
    home: 'The sweep. Cover that wraps around the things you own and the business you run.',
    lead: 'Cover that wraps around the things you own and the business you run, so one bad day stays one bad day.',
    groups: [
      { name: 'For you and your home', items: [
        ['Motor Vehicle Insurance', 'Cover for accidents, theft and damage to your car.', 'You can choose anything from full cover to damage you cause to other people only. The excess you agree to affects what you pay each month.'],
        ['Household Contents Insurance', 'Cover for the belongings inside your home.', 'Insure what it would cost to replace everything today. If you insure for less, a claim can be paid out for less.'],
        ['Homeowners Insurance', 'Cover for the building itself.', 'It covers the structure, such as walls, roof and fixtures. Banks normally ask for it when you have a home loan.'],
        ['Personal Liability Cover', 'Cover for claims made against you by other people.', 'For example, if a visitor is hurt at your home or you damage a neighbour\'s property by accident.']
      ] },
      { name: 'For your business', items: [
        ['Business Insurance', 'Protection shaped around how your business works.', 'Several types of cover can sit in one policy, from stock and equipment to money and theft.'],
        ['Commercial Property Cover', "Cover for your premises and what's in them.", 'It matters whether you own or rent, because your lease may say who insures what.'],
        ['Business Interruption Cover', 'Cover for lost income while you get back on your feet.', 'It is usually linked to damage that your policy already covers, such as a fire.'],
        ['Commercial Motor Insurance', 'Cover for work vehicles, from one bakkie to a fleet.', 'A private car policy may not pay out if the vehicle is being used for work.'],
        ['Public Liability Cover', 'Cover for injury or damage claims from the public.', 'Some clients, landlords and tenders ask for proof of it before you can start.']
      ] }
    ],
    faqs: [
      ['What is an excess?', 'It is the part of a claim you pay yourself. A higher excess usually means a lower monthly premium, as long as you could afford it on the day.'],
      ['What do I need for a quote?', "For a car, have the registration, year, model and where it's parked overnight. For a home, have the address, a list of what you own and your security details. Mention any past claims too."],
      ['Can I use my own car for business?', "Tell your insurer first. If you make deliveries or carry clients or stock, you may need business use added or a commercial policy."]
    ]
  },
  {
    slug: 'wills-and-estates', name: 'Wills and estates', pose: 'estates', part: 'all',
    short: 'Wills, legacy planning and support after a loss',
    title: 'Wills, estate planning and deceased estate support in KwaZulu-Natal',
    home: "The whole picture. Everything you've built, passed on intact to the people you choose.",
    lead: "Put your wishes in writing while it's easy, and have someone to turn to when it isn't.",
    groups: [{ items: [
      ['Will Drafting and Estate Planning', 'Your wishes, written down properly.', 'A will says who inherits, who looks after young children and who handles your estate. Review it after a marriage, divorce, birth or property purchase.'],
      ['Estate Administration Assistance', 'Help with the paperwork and the process.', 'Winding up an estate means reporting it, gathering documents, settling debts and passing on what remains. It can take many months.'],
      ['Beneficiary and Legacy Planning', 'Decide who receives what, and how.', 'The names on your policies and funds count as well as your will. We help you check that they all still say what you mean.'],
      ['Deceased Estate Support', 'Someone to guide your family after a loss.', 'We help you understand what needs to happen first, which documents to find and who to contact.']
    ] }],
    faqs: [
      ["What happens if I don't have a will?", "South African law decides who inherits, using a fixed order of relatives. That may not be what you'd have chosen."],
      ['What makes a will valid?', "It must be in writing and signed by you in front of two witnesses, who sign as well. Anyone who inherits from the will shouldn't be a witness."],
      ['Someone in my family has passed away. Where do we start?', 'Find the original will, ID documents and the death certificate, then message us. We can talk you through what comes next.']
    ]
  }
]

export const idFor = name => name.toLowerCase().replace(/[^a-z]+/g, '-')

// "Where are you now?": what to talk about first, by situation
export const STAGES = {
  starting: ['Income Protection', 'Funeral Cover', 'Motor Vehicle Insurance', 'Retirement Annuities'],
  family: ['Life Cover', 'Severe Illness Cover', 'Homeowners Insurance', 'Will Drafting and Estate Planning'],
  business: ['Business Insurance', 'Business Interruption Cover', 'Commercial Motor Insurance', 'Public Liability Cover'],
  retiring: ['Pension and Retirement Fund Transfers', 'Preservation Funds', 'Endowment Investments', 'Beneficiary and Legacy Planning'],
  estate: ['Deceased Estate Support', 'Estate Administration Assistance']
}
