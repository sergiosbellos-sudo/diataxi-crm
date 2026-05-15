import { NextResponse } from 'next/server';
import { createClientFolderStructure } from '@/lib/storage/dropbox';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const { clientId, clientName } = await request.json();

    if (!clientId || !clientName) {
      return NextResponse.json({ error: 'Missing clientId or clientName' }, { status: 400 });
    }

    // 1. Create Dropbox folder structure
    const { folderPath, folderUrl } = await createClientFolderStructure(clientName, clientId);

    // 2. Update client in Supabase with Dropbox info
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('clients')
      .update({
        dropbox_folder_path: folderPath,
        dropbox_folder_url: folderUrl,
      })
      .eq('id', clientId);

    if (updateError) {
      console.error('Error updating client with Dropbox info:', updateError);
      return NextResponse.json({ error: 'Failed to update client with Dropbox info' }, { status: 500 });
    }

    return NextResponse.json({ success: true, folderPath, folderUrl });
  } catch (error) {
    console.error('Error in create-folder API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
