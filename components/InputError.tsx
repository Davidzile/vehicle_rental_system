
interface InputErrorProps {
  message?: string | string[]; // Zod can return a single string or an array
}

export default function InputError({ message }: InputErrorProps) {
  if (!message) return null;

  // Handle both single strings and arrays of errors
  const errorText = Array.isArray(message) ? message[0] : message;

  return (
    <p className="mt-1 text-sm font-medium text-red-500 animate-in fade-in slide-in-from-top-1">
      {errorText}
    </p>
  );
}
