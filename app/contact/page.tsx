
export default function Contact() {
  return (
    <main id="home" className="min-h-screen bg-white text-slate-900">
      <section className="bg-blue-950 px-6 py-24 text-center text-white">
        <p className="font-semibold uppercase tracking-widest text-yellow-400">
          We Would Love to Hear From You
        </p>

        <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
          Contact Us
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-blue-100">
          Whether you have a question, need prayer or want to
          connect with our church family, we are here for you.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold text-blue-950">
            Get in Touch
          </h2>

          <p className="mt-5 leading-8 text-slate-600">
            We welcome your questions, feedback and prayer requests.
            Please reach out to us.
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <h3 className="font-bold text-blue-950">Church Address</h3>
              <p className="mt-2 text-slate-600">
                Church address will be added here.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-blue-950">Phone Number</h3>
              <p className="mt-2 text-slate-600">
                Church phone number will be added here.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-blue-950">Email Address</h3>
              <p className="mt-2 text-slate-600">
                Church email will be added here.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 p-8">
          <h2 className="text-2xl font-bold text-blue-950">
            Send Us a Message
          </h2>

          <form className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block font-semibold">
                Your Name
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-yellow-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-yellow-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Subject
              </label>
              <input
                type="text"
                placeholder="Message subject"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-yellow-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Your Message
              </label>
              <textarea
                rows={5}
                placeholder="Write your message here..."
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-yellow-500"
              />
            </div>

            <button
              type="button"
              className="w-full rounded-lg bg-blue-950 px-6 py-4 font-bold text-white transition hover:bg-yellow-500 hover:text-blue-950"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
