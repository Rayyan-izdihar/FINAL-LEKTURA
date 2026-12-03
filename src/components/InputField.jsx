import { kelasInput } from '@/lib/gaya';

// Satu kolom isian lengkap dengan labelnya.
// Semua props lain (type, value, onChange, required, ...) diteruskan ke <input>.
export default function InputField({ label, name, ...props }) {
    const className = name === "password" ? `${kelasInput} [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-credentials-auto-fill-button]:hidden` : kelasInput
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            <input name={name} className={className} {...props} />
        </label>
    );
}