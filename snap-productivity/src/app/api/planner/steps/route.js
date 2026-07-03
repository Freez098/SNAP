import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function PATCH(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { stepId, done } = await request.json();

    const updatedStep = await db.projectStep.update({
      where: { id: parseInt(stepId) },
      data: { done }
    });

    // Re-calculate project progress
    const project = await db.project.findUnique({
      where: { id: updatedStep.projectId },
      include: { steps: true }
    });

    const doneCount = project.steps.filter(s => s.done).length;
    const progress = Math.round((doneCount / project.steps.length) * 100);

    const updatedProject = await db.project.update({
      where: { id: project.id },
      data: { progress },
      include: { steps: true }
    });

    // Award coins
    let coinsEarned = 0;
    if (done) {
      coinsEarned += 5;
      if (progress === 100) {
        coinsEarned += 20; // Project complete bonus!
      }
    }

    if (coinsEarned > 0) {
      await db.user.update({
        where: { id: payload.userId },
        data: { snapCoins: { increment: coinsEarned } }
      });
    }

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error("Update step error:", error);
    return NextResponse.json({ error: "Failed to update step" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, title, estimatedHours } = await request.json();

    await db.projectStep.create({
      data: {
        projectId: parseInt(projectId),
        title,
        estimatedHours: parseFloat(estimatedHours) || 0,
        done: false
      }
    });

    // Re-calculate project progress
    const project = await db.project.findUnique({
      where: { id: parseInt(projectId) },
      include: { steps: true }
    });

    const doneCount = project.steps.filter(s => s.done).length;
    const progress = Math.round((doneCount / project.steps.length) * 100);

    const updatedProject = await db.project.update({
      where: { id: project.id },
      data: { progress },
      include: { steps: true }
    });

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error("Create step error:", error);
    return NextResponse.json({ error: "Failed to create step" }, { status: 500 });
  }
}

export async function DELETE(request) {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(COOKIE_NAME)?.value;
      const payload = token ? await verifyToken(token) : null;
  
      if (!payload?.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
  
      const { projectId } = await request.json();
  
      await db.project.delete({
        where: { 
            id: parseInt(projectId),
            userId: payload.userId // Ensure user owns the project
        }
      });
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("Delete project error:", error);
      return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
    }
  }
