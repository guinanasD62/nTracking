<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\File;
use Swift_Attachment;

class TestEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $subject;
    public $message;
    public $images;

    /**
     * Create a new message instance.
     *
     * @param string $subject
     * @param string $message
     * @param array $images
     */

    public function __construct($subject, $message, $images = [])
    {
        $this->subject = $subject;
        $this->message = $message;
        $this->images = $images;
    }

    /**
     * Build the message.
     */
    // public function build()
    // {
    //     $email = $this->from('do-not-reply@novatechset.com', 'NTRAC')
    //                 ->cc('rlim@novatechset.com')
    //                 ->subject($this->subject)
    //                 ->html($this->message);
        
    //     if ($this->images) {
    //         foreach ($this->images as $index => $imagePath) {
    //             $imageName = basename($imagePath);
    //             if (File::exists($imagePath)) {
    //                 $email->attach($imagePath, [
    //                     'as' => $imageName,
    //                     'mime' => File::mimeType($imagePath),
    //                     'contentId' => 'image'.$index,
    //                 ]);
    //             }
    //         }
    //     }

    //     return $email;
        
    // }

    public function build()
    {
        // $message = $this->subject($this->subject)->html($this->message);

        foreach ($this->images as $index => $imagePath) {
            if (File::exists($imagePath)) {
                $imageData = file_get_contents($imagePath);
                $mimeType = File::mimeType($imagePath);
                $base64 = base64_encode($imageData);
                $src = "data:{$mimeType};base64,{$base64}";

                // Replace cid placeholder in your HTML
                $this->message = str_replace("cid:image{$index}\"", $src."\"", $this->message);
            }
        }

        // Ensure HTML is updated after replacing CID placeholders
        return $this->from('do-not-reply@novatechset.com', 'NTRAC')
                    ->bcc('rlim@novatechset.com')
                    ->subject($this->subject)
                    ->html($this->message);

        // return $message;
    }

}