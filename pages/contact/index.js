import Head from "next/head";
import { useState } from "react";
import { BsArrowRight } from "react-icons/bs";
import { motion } from "framer-motion";
import { fadeIn } from "../../variants";
import { contactService } from "../../services";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      if (!formData.name.trim()) {
        throw new Error("Name is required");
      }
      if (!formData.email.trim()) {
        throw new Error("Email is required");
      }
      if (!formData.message.trim() || formData.message.trim().length < 10) {
        throw new Error("Message is required and must be at least 10 characters");
      }

      await contactService.sendMessage(formData);

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
      setSubmitStatus("success");

      setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
    } catch (error) {
      console.error("Failed to send message:", error);
      setErrorMessage(
        error.message || "Failed to send message. Please try again."
      );
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen xl:h-full bg-primary/30 pb-28 xl:pb-0">
      <Head>
        <title>Contact | Ajay Nair</title>
        <meta
          name="description"
          content="Get in touch with Ajay Nair for full stack software engineering roles and technical collaborations."
        />
      </Head>
      <div className="container mx-auto py-4 xl:py-32 text-center xl:text-left flex items-center justify-center h-full">
        <div className="flex flex-col w-full max-w-[700px]">
          <motion.h2
            variants={fadeIn("up", 0.08)}
            initial="hidden"
            animate="show"
            className="h2 text-center mb-6 md:mb-10"
          >
            Let&apos;s <span className="text-accent">connect.</span>
          </motion.h2>

          {submitStatus === "success" && (
            <motion.div
              variants={fadeIn("up", 0.12)}
              initial="hidden"
              animate="show"
              className="mb-6 p-4 bg-green-500/15 border border-green-500 rounded-lg text-green-500 text-center text-sm font-medium"
            >
              ✓ Message sent successfully! I&apos;ll get back to you soon.
            </motion.div>
          )}

          {submitStatus === "error" && (
            <motion.div
              variants={fadeIn("up", 0.12)}
              initial="hidden"
              animate="show"
              className="mb-6 p-4 bg-red-500/15 border border-red-500 rounded-lg text-red-500 text-center text-sm font-medium"
            >
              ✗ {errorMessage}
            </motion.div>
          )}

          <motion.form
            variants={fadeIn("up", 0.14)}
            initial="hidden"
            animate="show"
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col gap-4 md:gap-5 w-full mx-auto"
          >
            <div className="flex flex-col md:flex-row gap-4 md:gap-5 w-full">
              <input
                type="text"
                name="name"
                aria-label="Name"
                autoComplete="name"
                placeholder="Name"
                className="input"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
              <input
                type="email"
                name="email"
                aria-label="Email"
                autoComplete="email"
                placeholder="Email"
                className="input"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isSubmitting}
                required
              />
            </div>
            <input
              type="text"
              name="subject"
              aria-label="Subject"
              placeholder="Subject"
              className="input"
              value={formData.subject}
              onChange={handleInputChange}
              disabled={isSubmitting}
            />
            <textarea
              name="message"
              aria-label="Message"
              placeholder="Message (minimum 10 characters)"
              className="textarea"
              value={formData.message}
              onChange={handleInputChange}
              disabled={isSubmitting}
              required
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn bg-accent text-accent-ink font-semibold rounded-full border border-accent px-8 transition-all duration-300 flex items-center justify-center overflow-hidden hover:opacity-90 group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer relative"
            >
              <span className="group-hover:translate-y-[120px] group-hover:opacity-0 transition-all duration-300">
                {isSubmitting ? "Sending..." : "Let's talk"}
              </span>
              <BsArrowRight className="-translate-y-[120%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 absolute text-[22px]" />
            </button>
          </motion.form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
