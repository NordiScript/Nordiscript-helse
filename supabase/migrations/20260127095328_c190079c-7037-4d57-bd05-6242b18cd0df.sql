-- Create table for student quick notes (memos and important messages)
CREATE TABLE public.student_quick_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note_type TEXT NOT NULL CHECK (note_type IN ('memo', 'important')),
  content TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_quick_notes ENABLE ROW LEVEL SECURITY;

-- Create policies for user access only
CREATE POLICY "Users can view their own quick notes" 
ON public.student_quick_notes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own quick notes" 
ON public.student_quick_notes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quick notes" 
ON public.student_quick_notes 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own quick notes" 
ON public.student_quick_notes 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_student_quick_notes_user_type ON public.student_quick_notes(user_id, note_type);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_student_quick_notes_updated_at
BEFORE UPDATE ON public.student_quick_notes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();